import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { unit06Manifest } from '../../src/units/math-4a-unit06';
import { Stage1SideForge } from '../../src/units/math-4a-unit06/stages/Stage1SideForge';
import { Stage2AngleRadar } from '../../src/units/math-4a-unit06/stages/Stage2AngleRadar';
import { Stage3EvolutionPegboard } from '../../src/units/math-4a-unit06/stages/Stage3EvolutionPegboard';
import { Stage4CongruentAltar } from '../../src/units/math-4a-unit06/stages/Stage4CongruentAltar';
import { Stage5MasterLogicLab } from '../../src/units/math-4a-unit06/stages/Stage5MasterLogicLab';
import {
  evaluateStage1Rods,
  generateUnit06Stage1Round,
  generateUnit06Stage2Round,
  generateUnit06Stage3Round,
  generateUnit06Stage4Round,
  generateUnit06Stage5DynamicRound,
  type Unit06RngFn,
} from '../../src/units/math-4a-unit06/utils/unit06QuestionGenerator';
import { resetRecentDecks } from '../../src/utils/antiRepeatDeck';
import { playNewThinkingStep } from './thinkingTestHelper';

function createSeededRng(seed: number): Unit06RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function peekSeededRound<T>(build: () => T): T {
  resetRecentDecks();
  const result = build();
  resetRecentDecks();
  return result;
}

describe('第 6 單元《三角形》五大關卡整合測試（能量尺、90° 角尺、釘板、疊合祭壇、邏輯挑戰室與重玩）', () => {
  it('關卡 1【護盾邊長鍛造爐】：驗證旋轉、能量尺逐邊量測、能量棒三角不等式動畫與過關重玩', () => {
    const seed = 60101;
    const round1 = peekSeededRound(() => generateUnit06Stage1Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage1SideForge unit={unit06Manifest} onBackToHub={() => {}} rng={createSeededRng(seed)} />
      </ProgressProvider>
    );

    round1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (q.kind === 'classify_sides') {
        // 初始不提前顯示邊長標籤
        expect(screen.queryByTestId('measured-edge-badge-0')).not.toBeInTheDocument();
        fireEvent.click(screen.getByTestId('u6-s1-edge-0'));
        expect(screen.getByTestId('measured-edge-badge-0')).toBeInTheDocument();

        if (idx === 0) {
          const wrongType = q.expectedSideType === 'equilateral' ? 'scalene' : 'equilateral';
          fireEvent.click(screen.getByTestId(`u6-s1-type-${wrongType}`));
          fireEvent.click(document.getElementById('btn-submit-u6-stage1')!);
          expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('能量尺');
        }

        fireEvent.click(screen.getByTestId(`u6-s1-type-${q.expectedSideType}`));
        fireEvent.click(document.getElementById('btn-submit-u6-stage1')!);
        fireEvent.click(document.getElementById('btn-next-u6-stage1')!);
      } else {
        // 找一組無法圍成三角形的 3 根棒子觸發接不到一起動畫
        let badTriple: [number, number, number] | null = null;
        let goodTriple: [number, number, number] | null = null;
        for (let i = 0; i < 5; i++) {
          for (let j = i + 1; j < 5; j++) {
            for (let k = j + 1; k < 5; k++) {
              const ev = evaluateStage1Rods(q.targetSideType, [
                q.rods[i].lengthCm,
                q.rods[j].lengthCm,
                q.rods[k].lengthCm,
              ]);
              if (ev.reasonKey === 'cannot_close' && !badTriple) badTriple = [i, j, k];
              if (ev.passed && !goodTriple) goodTriple = [i, j, k];
            }
          }
        }
        expect(badTriple).not.toBeNull();
        expect(goodTriple).not.toBeNull();

        badTriple!.forEach((i) => fireEvent.click(screen.getByTestId(`u6-s1-rod-${i}`)));
        fireEvent.click(document.getElementById('btn-submit-u6-stage1-rods')!);
        expect(screen.getByTestId('u6-s1-rod-gap-alert')).toBeInTheDocument();

        fireEvent.click(document.getElementById('btn-u6-s1-rods-reset')!);
        goodTriple!.forEach((i) => fireEvent.click(screen.getByTestId(`u6-s1-rod-${i}`)));
        fireEvent.click(document.getElementById('btn-submit-u6-stage1-rods')!);
        fireEvent.click(document.getElementById('btn-next-u6-stage1')!);
      }
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('三邊平衡水晶盾');
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
  });

  it('關卡 2【角度雷達道館】：驗證 90° 角尺貼齊與答錯才標亮最大角迷思引導', () => {
    const seed = 60202;
    const round1 = peekSeededRound(() => generateUnit06Stage2Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage2AngleRadar
          unit={unit06Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      // 初始不標亮最大角，也不自動放角尺
      expect(screen.queryByTestId('u6-s2-largest-angle-highlight')).not.toBeInTheDocument();
      fireEvent.click(screen.getByTestId('u6-s2-vertex-0'));
      expect(screen.getByTestId('u6-s2-right-angle-ruler')).toBeInTheDocument();

      if (q.expectedAngleType !== 'acute') {
        // 故意選銳角 -> 觸發亮紅最大角提示
        fireEvent.click(screen.getByTestId('u6-s2-type-acute'));
        fireEvent.click(document.getElementById('btn-submit-u6-stage2')!);
        expect(screen.getByTestId('u6-s2-largest-angle-highlight')).toBeInTheDocument();
      }

      fireEvent.click(screen.getByTestId(`u6-s2-type-${q.expectedAngleType}`));
      fireEvent.click(document.getElementById('btn-submit-u6-stage2')!);
      fireEvent.click(document.getElementById('btn-next-u6-stage2')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('直角雷達星辰盾');
  });

  it('關卡 3【雙重屬性進化釘板】：驗證共線提示、自由格點作圖過關與重玩', () => {
    const seed = 60303;
    const round1 = peekSeededRound(() => generateUnit06Stage3Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage3EvolutionPegboard
          unit={unit06Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (idx === 0) {
        // 先故意點共線 3 點 -> 觸發共線提醒
        fireEvent.click(screen.getByTestId('u6-s3-peg-0-0'));
        fireEvent.click(screen.getByTestId('u6-s3-peg-2-0'));
        fireEvent.click(screen.getByTestId('u6-s3-peg-4-0'));
        fireEvent.click(document.getElementById('btn-submit-u6-stage3')!);
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('一直線');
        fireEvent.click(document.getElementById('btn-u6-s3-clear')!);
      }

      q.sampleSolution.forEach((pt) => {
        fireEvent.click(screen.getByTestId(`u6-s3-peg-${pt.x}-${pt.y}`));
      });
      fireEvent.click(document.getElementById('btn-submit-u6-stage3')!);
      fireEvent.click(document.getElementById('btn-next-u6-stage3')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('雙重進化菱光盾');
  });

  it('關卡 4【全等護盾疊合祭壇】：驗證前 2 題手動旋轉翻轉疊合、後 2 題答錯自動疊合揭密與過關', () => {
    const seed = 60404;
    const round1 = peekSeededRound(() => generateUnit06Stage4Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage4CongruentAltar
          unit={unit06Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (idx < 2) {
        expect(screen.getByTestId('u6-s4-rotate')).toBeInTheDocument();
        expect(screen.getByTestId('u6-s4-flip')).toBeInTheDocument();
        fireEvent.click(screen.getByTestId('u6-s4-overlay-btn'));
        expect(screen.getByTestId('u6-s4-overlay-clone')).toBeInTheDocument();
      } else {
        expect(screen.queryByTestId('u6-s4-rotate')).not.toBeInTheDocument();
        if (idx === 2) {
          // 刻意選錯對應頂點 -> 觸發自動翻轉疊合動畫
          const wrongV = q.expectedVertex === 'D' ? 'E' : 'D';
          fireEvent.click(screen.getByTestId(`u6-s4-ans-v-${wrongV}`));
          fireEvent.click(screen.getByTestId(`u6-s4-ans-e-${q.expectedEdge}`));
          fireEvent.click(document.getElementById('btn-submit-u6-stage4')!);
          expect(screen.getByTestId('u6-s4-overlay-clone')).toBeInTheDocument();
        }
      }

      fireEvent.click(screen.getByTestId(`u6-s4-ans-v-${q.expectedVertex}`));
      fireEvent.click(screen.getByTestId(`u6-s4-ans-e-${q.expectedEdge}`));
      fireEvent.click(document.getElementById('btn-submit-u6-stage4')!);
      fireEvent.click(document.getElementById('btn-next-u6-stage4')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('鏡像疊合聖光盾');
  });

  it('關卡 5【道館館主邏輯挑戰室】：驗證動態 5 選 3 輪替（新思維交替、既有抓錯/排除、開放多條件釘板）與家長本機紀錄', () => {
    const seed = 60505;
    const expected = peekSeededRound(() => generateUnit06Stage5DynamicRound(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage5MasterLogicLab
          unit={unit06Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    // 題型 1：新思維機制（3 問猜真相 或 矛盾法庭）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const firstNewKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-u6-stage5',
      nextBtnId: 'btn-next-u6-stage5',
      triggerOneMistake: true,
    });
    expect(firstNewKind).toBe(expected[0].kind);

    // 題型 2：既有邏輯題（抓錯偵探 或 線索排除）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const q2 = expected[1];
    if (q2.kind === 'myth_detective') {
      const rightReason = q2.reasons.find((r) => r.isCorrect)!;
      fireEvent.click(screen.getByTestId('u6-s5-verdict-false'));
      fireEvent.click(screen.getByTestId(`u6-s5-${rightReason.id}`));
      fireEvent.click(document.getElementById('btn-submit-u6-stage5')!);
      fireEvent.click(document.getElementById('btn-next-u6-stage5')!);
    } else {
      const targetIdx = q2.cards.findIndex((c) => c.id === q2.targetCardId);
      const otherIdx = (targetIdx + 1) % 4;
      fireEvent.click(screen.getByTestId(`u6-s5-elim-${otherIdx}`));
      expect(screen.getByTestId(`u6-clue-card-${otherIdx}`)).toHaveAttribute(
        'data-eliminated',
        'true'
      );
      fireEvent.click(screen.getByTestId(`u6-s5-pick-${targetIdx}`));
      fireEvent.click(document.getElementById('btn-submit-u6-stage5')!);
      fireEvent.click(document.getElementById('btn-next-u6-stage5')!);
    }

    // 題型 3（壓軸）：開放多條件釘板（使用第二組合法畫法驗證開放多解）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expected[2].sampleSolutions[1].forEach((pt) => {
      fireEvent.click(screen.getByTestId(`u6-s5-peg-${pt.x}-${pt.y}`));
    });
    fireEvent.click(document.getElementById('btn-submit-u6-stage5')!);
    fireEvent.click(document.getElementById('btn-finish-u6-stage5')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('道館館主榮譽金盃');

    // 再挑戰一輪新題目：驗證相鄰輪次優先切換不同款新思維題型
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const secondNewKind = screen.queryByTestId('qa-board')
      ? 'question_asker'
      : 'contradiction_court';
    expect(secondNewKind).not.toBe(firstNewKind);

    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit06'].stages['stage-5'].status).toBe('completed');
    expect(saved.units['math-4a-unit06'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(saved.units['math-4a-unit06'].stages['stage-5'].totalMistakes).toBe(1);
    expect(saved.units['math-4a-unit06'].stages['stage-5'].playCount).toBe(2);
  });
});
