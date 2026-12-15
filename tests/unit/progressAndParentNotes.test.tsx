import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ParentNotesDrawer } from '../../src/components/ParentNotesDrawer';
import {
  createEmptyFeynmanStore,
  markFeynmanParentStamped,
  markFeynmanTaught,
  saveFeynmanStore,
} from '../../src/components/feynman';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import {
  createEmptyStore,
  getHotspotStageIds,
  loadProgressStore,
  PROGRESS_STORAGE_KEY,
  recordStageComplete,
  recordStageEnter,
  recordStageMistake,
  resetProgressStore,
  saveProgressStore,
} from '../../src/storage/progressStorage';
import { unit09Manifest } from '../../src/units/math-4a-unit09';

describe('progressStorage 與 ParentNotesDrawer 家長小筆記測試', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('正確讀寫 localStorage、統計試錯次數、找出卡關熱點並支援重設', () => {
    let store = createEmptyStore();
    store = recordStageEnter(store, 'math-4a-unit09', 'stage-1');
    store = recordStageComplete(store, 'math-4a-unit09', 'stage-1');
    store = recordStageEnter(store, 'math-4a-unit09', 'stage-3');
    store = recordStageMistake(store, 'math-4a-unit09', 'stage-3', 'borrow_as_10');
    store = recordStageMistake(store, 'math-4a-unit09', 'stage-3', 'borrow_as_10');
    store = recordStageMistake(store, 'math-4a-unit09', 'stage-2', 'compare_mismatch');

    saveProgressStore(store);
    const loaded = loadProgressStore();
    expect(loaded.units['math-4a-unit09'].stages['stage-1'].status).toBe('completed');
    expect(loaded.units['math-4a-unit09'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(loaded.units['math-4a-unit09'].stages['stage-3'].totalMistakes).toBe(2);

    const hotspots = getHotspotStageIds(loaded, 'math-4a-unit09', [
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
    ]);
    expect(hotspots).toEqual(['stage-3']);

    resetProgressStore();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it('家長小筆記支援「長按 1 秒防誤觸開啟」、自動置頂卡關熱點與二次確認清除紀錄', () => {
    vi.useFakeTimers();

    // 預先寫入關卡 3 試錯 3 次作為卡關熱點
    let initial = createEmptyStore();
    initial = recordStageEnter(initial, unit09Manifest.id, 'stage-3');
    initial = recordStageMistake(initial, unit09Manifest.id, 'stage-3', 'borrow_as_10');
    initial = recordStageMistake(initial, unit09Manifest.id, 'stage-3', 'borrow_as_10');
    initial = recordStageMistake(initial, unit09Manifest.id, 'stage-3', 'borrow_as_10');
    saveProgressStore(initial);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });

    // 1. 輕點一下（200ms 放開）：不開啟抽屜，顯示大人防誤觸提示
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    fireEvent.pointerUp(triggerBtn);
    expect(screen.queryByTestId('parent-notes-drawer')).not.toBeInTheDocument();
    expect(screen.getByTestId('parent-notes-tap-hint')).toBeInTheDocument();

    // 2. 長按滿 1 秒（1000ms）：開啟抽屜
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    expect(screen.getByTestId('parent-notes-drawer')).toBeInTheDocument();

    // 3. 驗證關卡 3 被標示為卡關熱點且顯示「借 1 當 10」迷思與陪聊句，且關卡 5 亦同步納入清單與陪聊指南
    const stage3Card = screen.getByTestId('misconception-card-stage-3');
    expect(stage3Card).toHaveAttribute('data-hotspot', 'true');
    expect(stage3Card).toHaveTextContent('借 1 當 10');

    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('總監邏輯挑戰室');
    const stage5Card = screen.getByTestId('misconception-card-stage-5');
    expect(stage5Card).toHaveTextContent('逆向倒推');

    // 4. 驗證重設紀錄需二次確認
    fireEvent.click(screen.getByRole('button', { name: '重設全部紀錄' }));
    expect(screen.getByTestId('reset-confirm-box')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '確定清除重設' }));

    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute(
      'data-hotspot',
      'false'
    );
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it('家長小筆記支援五單元分頁切換檢視「第 6、7、8、9、10 單元」各自進度、卡關熱點與陪聊句', () => {
    vi.useFakeTimers();

    let initial = createEmptyStore();
    initial = recordStageEnter(initial, 'math-4a-unit06', 'stage-2');
    initial = recordStageMistake(initial, 'math-4a-unit06', 'stage-2', 'wrong_angle_obtuse');
    initial = recordStageEnter(initial, 'math-4a-unit07', 'stage-4');
    initial = recordStageMistake(initial, 'math-4a-unit07', 'stage-4', 'decimal_misaligned');
    initial = recordStageMistake(initial, 'math-4a-unit07', 'stage-4', 'decimal_misaligned');
    initial = recordStageMistake(initial, 'math-4a-unit07', 'stage-4', 'decimal_misaligned');
    initial = recordStageEnter(initial, 'math-4a-unit08', 'stage-2');
    initial = recordStageMistake(initial, 'math-4a-unit08', 'stage-2', 'addsub_before_muldiv');
    initial = recordStageMistake(initial, 'math-4a-unit08', 'stage-2', 'addsub_before_muldiv');
    initial = recordStageEnter(initial, 'math-4a-unit09', 'stage-4');
    initial = recordStageComplete(initial, 'math-4a-unit09', 'stage-4');
    initial = recordStageEnter(initial, 'math-4a-unit10', 'stage-1');
    initial = recordStageMistake(initial, 'math-4a-unit10', 'stage-1', 'omission_symbol_vertical');
    initial = recordStageMistake(initial, 'math-4a-unit10', 'stage-1', 'omission_symbol_vertical');
    saveProgressStore(initial);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    // 預設位於第 9 單元，確認五單元分頁皆存在且關卡 4 已過關
    expect(screen.getByTestId('parent-unit-tabs')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit06')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit07')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit08')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit09')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit10')).toBeInTheDocument();
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('已過關');

    // 切換至第 6 單元《三角形》分頁
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-unit06'));
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('角度雷達道館');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至第 7 單元《小數》分頁
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-unit07'));
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('進站秒差直式計時板');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：3 次');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至第 8 單元《整數四則計算》分頁
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-unit08'));
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('球場販賣部收銀機');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至第 9 單元《分數》分頁確認陪聊句補充
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-unit09'));
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至第 10 單元《統計圖》分頁，確認關卡 1 顯示為卡關熱點與波浪省略符號陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-unit10'));
    expect(screen.getByTestId('parent-stage-row-stage-1')).toHaveTextContent('球探看圖入門');
    expect(screen.getByTestId('parent-stage-row-stage-1')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('misconception-card-stage-1')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-1')).toHaveTextContent('波浪符號');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');
  });

  it('家長小筆記支援「先選科目（數學｜自然｜社會）➔ 再選單元」三科雙層分頁，完整保留各科進度並顯示社會第 3 單元陪聊句', () => {
    vi.useFakeTimers();

    let initial = createEmptyStore();
    initial = recordStageEnter(initial, 'science-4a-unit03', 'stage-2');
    initial = recordStageMistake(initial, 'science-4a-unit03', 'stage-2', 'mirror_beam_hit_wall');
    initial = recordStageMistake(initial, 'science-4a-unit03', 'stage-2', 'mirror_beam_hit_wall');
    initial = recordStageEnter(initial, 'science-4a-unit03', 'stage-5');
    initial = recordStageComplete(initial, 'science-4a-unit03', 'stage-5');
    initial = recordStageEnter(initial, 'science-4a-unit04', 'stage-3');
    initial = recordStageMistake(initial, 'science-4a-unit04', 'stage-3', 'bulb_series_went_dark');
    initial = recordStageMistake(initial, 'science-4a-unit04', 'stage-3', 'bulb_series_went_dark');
    initial = recordStageEnter(initial, 'science-4a-unit04', 'stage-1');
    initial = recordStageComplete(initial, 'science-4a-unit04', 'stage-1');
    initial = recordStageEnter(initial, 'social-4a-unit03', 'stage-3');
    initial = recordStageMistake(initial, 'social-4a-unit03', 'stage-3', 'soc3_s3_part_arcade');
    initial = recordStageMistake(initial, 'social-4a-unit03', 'stage-3', 'soc3_s3_part_arcade');
    initial = recordStageEnter(initial, 'social-4a-unit03', 'stage-5');
    initial = recordStageComplete(initial, 'social-4a-unit03', 'stage-5');
    initial = recordStageEnter(initial, 'social-4a-unit04', 'stage-3');
    initial = recordStageMistake(initial, 'social-4a-unit04', 'stage-3', 'soc4_s3_calendar_sort_wrong');
    initial = recordStageMistake(initial, 'social-4a-unit04', 'stage-3', 'soc4_s3_calendar_sort_wrong');
    initial = recordStageEnter(initial, 'social-4a-unit04', 'stage-1');
    initial = recordStageComplete(initial, 'social-4a-unit04', 'stage-1');
    initial = recordStageEnter(initial, 'math-4a-deep-thinking', 'stage-4');
    initial = recordStageMistake(initial, 'math-4a-deep-thinking', 'stage-4', 'stage4_dec_no_hundredths_borrow');
    initial = recordStageMistake(initial, 'math-4a-deep-thinking', 'stage-4', 'stage4_frac_no_borrow_needed');
    initial = recordStageEnter(initial, 'math-4a-deep-thinking', 'stage-5');
    initial = recordStageComplete(initial, 'math-4a-deep-thinking', 'stage-5');
    initial = recordStageEnter(initial, 'english-4a-unit03', 'stage-4');
    initial = recordStageMistake(initial, 'english-4a-unit03', 'stage-4', 'eng3_s4_yes_contraction_trap');
    initial = recordStageMistake(initial, 'english-4a-unit03', 'stage-4', 'eng3_s4_yes_contraction_trap');
    initial = recordStageEnter(initial, 'english-4a-unit03', 'stage-1');
    initial = recordStageComplete(initial, 'english-4a-unit03', 'stage-1');
    initial = recordStageEnter(initial, 'english-4a-unit04', 'stage-2');
    initial = recordStageMistake(initial, 'english-4a-unit04', 'stage-2', 'eng4_s2_wrong_prep');
    initial = recordStageMistake(initial, 'english-4a-unit04', 'stage-2', 'eng4_s2_wrong_prep');
    initial = recordStageEnter(initial, 'english-4a-unit04', 'stage-4');
    initial = recordStageComplete(initial, 'english-4a-unit04', 'stage-4');
    initial = recordStageEnter(initial, 'mandarin-4a-l07', 'stage-4');
    initial = recordStageMistake(initial, 'mandarin-4a-l07', 'stage-4', 'md_l07_s4_qishi_wrong');
    initial = recordStageMistake(initial, 'mandarin-4a-l07', 'stage-4', 'md_l07_s4_qishi_wrong');
    initial = recordStageEnter(initial, 'mandarin-4a-l07', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l07', 'stage-5');
    initial = recordStageEnter(initial, 'mandarin-4a-l08', 'stage-4');
    initial = recordStageMistake(initial, 'mandarin-4a-l08', 'stage-4', 'md_l08_s4_tl_wrong');
    initial = recordStageMistake(initial, 'mandarin-4a-l08', 'stage-4', 'md_l08_s4_tl_wrong');
    initial = recordStageEnter(initial, 'mandarin-4a-l08', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l08', 'stage-5');
    initial = recordStageEnter(initial, 'mandarin-4a-l09', 'stage-3');
    initial = recordStageMistake(initial, 'mandarin-4a-l09', 'stage-3', 'md_l09_s3_rule_wrong');
    initial = recordStageMistake(initial, 'mandarin-4a-l09', 'stage-3', 'md_l09_s3_rule_wrong');
    initial = recordStageEnter(initial, 'mandarin-4a-l09', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l09', 'stage-5');
    initial = recordStageEnter(initial, 'mandarin-4a-l10', 'stage-4');
    initial = recordStageMistake(initial, 'mandarin-4a-l10', 'stage-4', 'md_l10_s4_bleach');
    initial = recordStageMistake(initial, 'mandarin-4a-l10', 'stage-4', 'md_l10_s4_bleach');
    initial = recordStageEnter(initial, 'mandarin-4a-l10', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l10', 'stage-5');
    initial = recordStageEnter(initial, 'mandarin-4a-l11', 'stage-3');
    initial = recordStageMistake(initial, 'mandarin-4a-l11', 'stage-3', 'md_l11_s3_irony');
    initial = recordStageMistake(initial, 'mandarin-4a-l11', 'stage-3', 'md_l11_s3_irony');
    initial = recordStageEnter(initial, 'mandarin-4a-l11', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l11', 'stage-5');
    initial = recordStageEnter(initial, 'mandarin-4a-l12', 'stage-3');
    initial = recordStageMistake(initial, 'mandarin-4a-l12', 'stage-3', 'md_l12_s3_rhet');
    initial = recordStageMistake(initial, 'mandarin-4a-l12', 'stage-3', 'md_l12_s3_rhet');
    initial = recordStageEnter(initial, 'mandarin-4a-l12', 'stage-5');
    initial = recordStageComplete(initial, 'mandarin-4a-l12', 'stage-5');
    saveProgressStore(initial);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    // 第一層科目切換列存在「數學」、「自然」、「社會」、「英語」、「國語」五科分頁
    expect(screen.getByTestId('parent-subject-tabs')).toBeInTheDocument();
    expect(screen.getByTestId('parent-subject-tab-math')).toBeInTheDocument();
    expect(screen.getByTestId('parent-subject-tab-science')).toBeInTheDocument();
    expect(screen.getByTestId('parent-subject-tab-social')).toBeInTheDocument();
    expect(screen.getByTestId('parent-subject-tab-english')).toBeInTheDocument();
    expect(screen.getByTestId('parent-subject-tab-mandarin')).toBeInTheDocument();

    // 切換至「自然（南一四上）」科目分頁：同時顯示第 3、4 兩個自然單元分頁
    fireEvent.click(screen.getByTestId('parent-subject-tab-science'));
    expect(screen.getByTestId('parent-tab-science-4a-unit03')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-science-4a-unit04')).toBeInTheDocument();
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('精靈神殿鏡面迷宮');
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveTextContent('小彈珠');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('因果排序');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至自然第 4 單元《電路好好玩》分頁，驗證關卡 3 卡關熱點與電路陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-science-4a-unit04'));
    expect(screen.getByTestId('parent-stage-row-stage-1')).toHaveTextContent('已過關');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('棒球場串並聯照明台');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('並聯');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('因果排序');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至「社會（康軒四上）」科目分頁：同時顯示第 3、4 兩個社會單元分頁
    fireEvent.click(screen.getByTestId('parent-subject-tab-social'));
    expect(screen.getByTestId('parent-tab-social-4a-unit03')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-social-4a-unit04')).toBeInTheDocument();
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('老街選址與建築解剖室');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('騎樓');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('因果排序');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至社會第 4 單元《家鄉的作息、節慶與節日》分頁，驗證關卡 3 熱點與曆法陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-social-4a-unit04'));
    expect(screen.getByTestId('parent-stage-row-stage-1')).toHaveTextContent('已過關');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('國曆 vs 農曆行事曆解謎');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('開齋節');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('因果排序');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至「英語（康軒四上）」科目分頁，同時顯示 Unit 3 與 Unit 4 雙分頁
    fireEvent.click(screen.getByTestId('parent-subject-tab-english'));
    expect(screen.getByTestId('parent-tab-english-4a-unit03')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-english-4a-unit04')).toBeInTheDocument();
    expect(screen.getByTestId('parent-stage-row-stage-1')).toHaveTextContent('已過關');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('誠實偵探對話台');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveTextContent('不能縮寫');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至英語 Unit 4《Earthquake Drill》分頁，驗證關卡 2 熱點、關卡 4 已過關與方位陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-english-4a-unit04'));
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('已過關');
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('教室方位與防災裝備箱');
    expect(screen.getByTestId('parent-stage-row-stage-2')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-2')).toHaveTextContent('馬克杯');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('二分排除');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('交叉比對');

    // 切換至第 5 科「國語（翰林四上）」科目分頁，同時顯示 L7～L12 全 6 課分頁並驗證進度、熱點與親子陪聊句
    fireEvent.click(screen.getByTestId('parent-subject-tab-mandarin'));
    expect(screen.getByTestId('parent-tab-mandarin-4a-l07')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4a-l08')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4a-l09')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4a-l10')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4a-l11')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4a-l12')).toBeInTheDocument();
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('麵包店「啟事」小主編');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveTextContent('啟事');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('失敗是一種必要的調味');

    // 切換至國語 L8《平凡的大俠》分頁，驗證關卡 4 熱點、關卡 5 已過關與專屬親子陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4a-l08'));
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('倒敘法 vs. 順敘法時光機');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveTextContent('倒敘法');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('熱心的平凡大俠');

    // 切換至國語 L9《王子折箭》分頁，驗證關卡 3 熱點、關卡 5 已過關與專屬親子陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4a-l09'));
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('讀懂劇本小導演');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('括號');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('可強、可忠、可仁、可智');

    // 切換至國語 L10《海中的熱帶雨林》分頁，驗證關卡 4 熱點、關卡 5 已過關與專屬親子陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4a-l10'));
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('珊瑚白化＆護海隊');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveTextContent('珊瑚其實是動物還是植物');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('息息相關、生生不息');

    // 切換至國語 L11《美食島》分頁，驗證關卡 3 熱點、關卡 5 已過關與專屬親子陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4a-l11'));
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('美食島真相透視鏡');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('為什麼明明是垃圾島');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('無塑任務小隊長');

    // 切換至國語壓軸 L12《寧靜的音樂會》分頁，驗證關卡 3 熱點、關卡 5 已過關與專屬親子陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4a-l12'));
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('深海詩歌意象共鳴台');
    expect(screen.getByTestId('parent-stage-row-stage-3')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-3')).toHaveTextContent('為什麼海底沒有聲音');
    expect(screen.getByTestId('misconception-card-stage-5')).toHaveTextContent('深海嘉賓三不守則');

    // 切回「數學（康軒四上）」完整顯示 6 個分頁（第 6～10 單元 ＋ 數學深度思考館）
    fireEvent.click(screen.getByTestId('parent-subject-tab-math'));
    expect(screen.getByTestId('parent-tab-math-4a-unit06')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit07')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit08')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit09')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-unit10')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-math-4a-deep-thinking')).toBeInTheDocument();

    // 點擊「數學深度思考館」分頁，驗證關卡 4 熱點、關卡 5 已過關與專屬陪聊句
    fireEvent.click(screen.getByTestId('parent-tab-math-4a-deep-thinking'));
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('換你當出題總監');
    expect(screen.getByTestId('parent-stage-row-stage-4')).toHaveTextContent('累計試錯：2 次');
    expect(screen.getByTestId('parent-stage-row-stage-5')).toHaveTextContent('已過關');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveAttribute('data-hotspot', 'true');
    expect(screen.getByTestId('misconception-card-stage-4')).toHaveTextContent('向整數借 1 桶');
  });

  it('家長小筆記同步顯示五科 22 題費曼特訓進度（X ∕ 22）與國語 L7–L12 全 6 題爸媽聽講檢核點', () => {
    vi.useFakeTimers();
    window.localStorage.clear();

    let feynman = createEmptyFeynmanStore();
    feynman = markFeynmanTaught(feynman, 'man-l07-notice-vs-insight', '2026-03-01T00:00:00.000Z');
    feynman = markFeynmanTaught(feynman, 'man-l08-flashback', '2026-03-02T00:00:00.000Z');
    feynman = markFeynmanTaught(feynman, 'man-l11-dash-vs-ellipsis', '2026-03-03T00:00:00.000Z');
    feynman = markFeynmanParentStamped(feynman, 'man-l09-script-stage', '2026-03-04T00:00:00.000Z');
    feynman = markFeynmanParentStamped(feynman, 'man-l10-condense-sentence', '2026-03-05T00:00:00.000Z');
    feynman = markFeynmanParentStamped(feynman, 'man-l12-polysemy-jiaoyang', '2026-03-06T00:00:00.000Z');
    saveFeynmanStore(feynman);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    expect(screen.getByTestId('parent-feynman-taught')).toHaveTextContent('已教懂 6 ∕ 22');
    expect(screen.getByTestId('parent-feynman-stamped')).toHaveTextContent('口說已蓋章 3 ∕ 22');
    expect(screen.getByTestId('parent-feynman-item-man-l07-notice-vs-insight')).toHaveTextContent(
      '啟事＝公開通知事情的公告'
    );
    expect(screen.getByTestId('parent-feynman-item-man-l08-flashback')).toHaveTextContent(
      '先把結果或特別物品放開頭引發好奇'
    );
    expect(screen.getByTestId('parent-feynman-item-man-l09-script-stage')).toHaveTextContent(
      '冒號後對白＝唸出來'
    );
    expect(screen.getByTestId('parent-feynman-item-man-l10-condense-sentence')).toHaveTextContent(
      '刪掉原因與舉例、保留主詞與核心結果'
    );
    expect(screen.getByTestId('parent-feynman-item-man-l11-dash-vs-ellipsis')).toHaveTextContent(
      '破折號＝聲音拉長'
    );
    expect(screen.getByTestId('parent-feynman-item-man-l12-polysemy-jiaoyang')).toHaveTextContent(
      '教養子女（動詞）'
    );
  });
});
