import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
} from '../../components/thinking/thinkingGamesEngine';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  G4S2_SCIENCE_U1_ID,
  G4S2_SCIENCE_U1_MISCONCEPTION_TAGS,
  G4S2_SCIENCE_U1_MISCONCEPTIONS,
  G4S2_SCIENCE_U1_STAGES,
  SCIENCE_4B_U1_STAGE_COMPONENTS,
  Science4bU1EmblemSvg,
  Science4bU1Hub,
  g4s2ScienceU1Manifest,
} from './index';
import {
  SCIENCE_4B_U1_POOL_AUDIT,
  SCIENCE_4B_U1_STAGE1_POOL_FOR_AUDIT,
  SCIENCE_4B_U1_STAGE2_POOL_FOR_AUDIT,
  SCIENCE_4B_U1_STAGE3_POOL_FOR_AUDIT,
  SCIENCE_4B_U1_STAGE4_POOL_FOR_AUDIT,
  SCIENCE_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  SCIENCE_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  buildVerifiedContradictionQuestionFromTemplate,
  evaluateScience4bU1Choice,
  generateScience4bU1Stage1Round,
  generateScience4bU1Stage2Round,
  generateScience4bU1Stage3Round,
  generateScience4bU1Stage4Round,
  generateScience4bU1Stage5Round,
} from './science4bU1Engine';
import {
  Science4bU1Stage1,
  Science4bU1Stage2,
  Science4bU1Stage3,
  Science4bU1Stage4,
  Science4bU1Stage5,
} from './Science4bU1Hub';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TRADEMARKS = /鋼彈|Gundam|寶可夢|Pokemon|樂高|LEGO|\bF1\b|法拉利|變形金剛|迪士尼/i;
const FORBIDDEN_OUT_OF_SCOPE =
  /摩擦係數|最大靜摩擦|槓桿|力臂|滑輪|輪軸|速率|距離÷時間|合力|阿基米德|胡克定律|彈性係數|牛頓|密度公式|V×D|kΔx/;
const FORBIDDEN_DOMINO_TAG = /起點|結果|第1步|第2步|第3步|第4步|開頭|結尾|第一步|最後/;
const NEUTRAL_COURT_SPEAKER = /^(整備員|海研員)[甲乙丙丁]$/;
const FORBIDDEN_COURT_SPOILER = /糊塗|說謊|撒謊|造假|錯誤|失實|胡說|假情報|騙人/;

const STRESS_ROUNDS = 40;

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createMemoryDeckStorage(): {
  adapter: DeckStorageAdapter;
  keys: () => string[];
} {
  const map = new Map<string, string>();
  return {
    adapter: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    },
    keys: () => [...map.keys()],
  };
}

function collectAllStaticTexts(): string[] {
  const texts: string[] = [
    g4s2ScienceU1Manifest.title,
    g4s2ScienceU1Manifest.themeTitle,
    g4s2ScienceU1Manifest.description,
    g4s2ScienceU1Manifest.hubLabel ?? '',
    g4s2ScienceU1Manifest.gradeLabel,
    g4s2ScienceU1Manifest.unitCode,
  ];
  for (const s of G4S2_SCIENCE_U1_STAGES) {
    texts.push(s.sectionCode, s.title, s.subtitle, s.ruleSummary, s.badge.name, s.badge.subtitle);
  }
  for (const m of G4S2_SCIENCE_U1_MISCONCEPTIONS) {
    texts.push(m.stageTitle, m.misconception, m.parentPromptPlain, String(m.parentPrompt));
  }
  for (const entry of Object.values(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS)) {
    texts.push(entry.label, entry.tip);
  }
  for (const q of SCIENCE_4B_U1_STAGE1_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.sceneCaption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SCIENCE_4B_U1_STAGE2_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.visualConfig.caption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SCIENCE_4B_U1_STAGE3_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.visualConfig.caption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SCIENCE_4B_U1_STAGE4_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.experimentGoal, q.prompt, q.successFeedback);
    for (const r of q.rows) texts.push(r.factorLabel, r.groupA, r.groupB);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const d of SCIENCE_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
    texts.push(d.chainBadge, d.chainTitle, d.summaryText, ...d.slotHints);
    for (const st of d.orderedSteps) texts.push(st.tag ?? '', st.text);
  }
  for (const c of SCIENCE_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
    texts.push(c.caseBadge, c.caseTitle, c.resolutionSummary);
    for (const cl of c.rawClues) texts.push(cl.speaker ?? '', cl.badgeText ?? '', cl.text);
    for (const r of c.rawReasons) texts.push(r.text);
  }
  return texts;
}

function startMissionIfOpen() {
  const startBtn = document.getElementById('btn-mission-start');
  if (startBtn) fireEvent.click(startBtn);
}

describe('南一四下自然 U1《生活中有趣的力》（g4s2_science_u1）純邏輯引擎與 40 輪壓力測試', () => {
  it('Manifest、5 關卡、徽章、家長引導與迷思標籤註冊契約完全合規', () => {
    expect(G4S2_SCIENCE_U1_ID).toBe('g4s2_science_u1');
    expect(g4s2ScienceU1Manifest.id).toBe('g4s2_science_u1');
    expect(g4s2ScienceU1Manifest.semesterId).toBe('g4s2');
    expect(g4s2ScienceU1Manifest.subject).toBe('science');
    expect(g4s2ScienceU1Manifest.subjectLabel).toBe('自然');
    expect(g4s2ScienceU1Manifest.gradeLabel).toBe('南一四下');
    expect(g4s2ScienceU1Manifest.unitCode).toBe('第 1 單元');
    expect(g4s2ScienceU1Manifest.title).toBe('生活中有趣的力');
    expect(g4s2ScienceU1Manifest.themeTitle).toBe('星際機甲整備塢 × 海研號深海浮力艙');
    expect(g4s2ScienceU1Manifest.hubLabel).toBe('機甲整備塢');
    expect(g4s2ScienceU1Manifest.accentColor).toBe('#0284c7');
    expect(g4s2ScienceU1Manifest.themeKey).toBe('mechaforce');

    expect(G4S2_SCIENCE_U1_STAGES).toHaveLength(5);
    expect(G4S2_SCIENCE_U1_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (const stage of G4S2_SCIENCE_U1_STAGES) {
      expect(stage.badge.kind).toBe('science');
    }

    expect(G4S2_SCIENCE_U1_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_SCIENCE_U1_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
    }

    // 所有標記皆以 sci4b_u1_ 前綴註冊且完整覆蓋題庫
    for (const tagKey of Object.keys(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS)) {
      expect(tagKey.startsWith('sci4b_u1_')).toBe(true);
    }
    for (const usedTag of SCIENCE_4B_U1_POOL_AUDIT.allMisconceptionTagsUsed) {
      expect(usedTag.startsWith('sci4b_u1_')).toBe(true);
      expect(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[usedTag], `缺少迷思標籤：${usedTag}`).toBeDefined();
      expect(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[usedTag].label.length).toBeGreaterThan(3);
      expect(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[usedTag].tip.length).toBeGreaterThan(8);
    }

    // 確認題庫數量門檻：前 4 關 >= 12（>= 2×5），第 5 關骨牌 >= 6、法庭 >= 6
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(12);
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(12);
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(12);
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(12);
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage5DominoTotal).toBeGreaterThanOrEqual(6);
    expect(SCIENCE_4B_U1_POOL_AUDIT.stage5CourtTotal).toBeGreaterThanOrEqual(6);
  });

  it('全單元靜態題庫與文案：零商標原名、零斜線分數、零紅叉、零超綱禁區', () => {
    const allTexts = collectAllStaticTexts();
    expect(allTexts.length).toBeGreaterThan(200);
    for (const text of allTexts) {
      expect(text, `出現商標詞：${text}`).not.toMatch(FORBIDDEN_TRADEMARKS);
      expect(text, `出現斜線分數：${text}`).not.toMatch(FORBIDDEN_SLASH_FRACTION);
      expect(text, `出現紅叉：${text}`).not.toMatch(FORBIDDEN_RED_CROSS);
      expect(text, `出現超綱禁區詞彙：${text}`).not.toMatch(FORBIDDEN_OUT_OF_SCOPE);
    }
  });

  it(`關卡 1～4 各 ${STRESS_ROUNDS} 輪壓力測試：相鄰輪 0 重複、g4s2 牌庫隔離、4 選項互斥且唯一正解`, () => {
    const generators = [
      { name: '關卡 1', fn: generateScience4bU1Stage1Round, seed: 41001 },
      { name: '關卡 2', fn: generateScience4bU1Stage2Round, seed: 41002 },
      { name: '關卡 3', fn: generateScience4bU1Stage3Round, seed: 41003 },
      { name: '關卡 4', fn: generateScience4bU1Stage4Round, seed: 41004 },
    ] as const;

    for (const { name, fn, seed } of generators) {
      const rng = createSeededRng(seed);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = fn({ rng, storage: store.adapter });
        expect(round, `${name} 每輪必須抽 5 題`).toHaveLength(5);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size, `${name} 第 ${r + 1} 輪不可有重複題`).toBe(5);

        for (const id of ids) {
          expect(prevIds.has(id), `${name} 第 ${r + 1} 輪出現相鄰重複題 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          expect(q.options).toHaveLength(4);
          const optIds = q.options.map((o) => o.id);
          const optLabels = q.options.map((o) => o.label);
          expect(new Set(optIds).size).toBe(4);
          expect(new Set(optLabels).size).toBe(4);

          const corrects = q.options.filter((o) => o.isCorrect);
          expect(corrects).toHaveLength(1);

          // 驗證正解與全部錯解的評分邏輯
          const okRes = evaluateScience4bU1Choice(q.options, corrects[0].id, q.successFeedback);
          expect(okRes.passed).toBe(true);
          expect(okRes.feedbackText).toBe(q.successFeedback);

          for (const wrong of q.options.filter((o) => !o.isCorrect)) {
            const wrongRes = evaluateScience4bU1Choice(q.options, wrong.id, q.successFeedback);
            expect(wrongRes.passed).toBe(false);
            expect(wrongRes.feedbackText.length).toBeGreaterThan(8);
            expect(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[wrongRes.misconceptionTag]).toBeDefined();
          }
        }
      }

      // 驗證 deck 嚴格隔離在 g4s2_g4_math_lab_recent_decks_v1
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      // 40 輪應走遍所有靜態題庫
      expect(seenIds.size).toBeGreaterThanOrEqual(12);
    }
  });

  it(`關卡 5（2 骨牌＋2 法庭）${STRESS_ROUNDS} 輪壓力測試：相鄰 0 重複、骨牌與雙見證法庭全數合規且見證人中性`, () => {
    const rng = createSeededRng(41005);
    const store = createMemoryDeckStorage();

    // 先逐一驗證全部 8 組矛盾法庭範本通過 verifyUniqueContradictionWitness
    for (const tpl of SCIENCE_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      type SimpleWorld = { claimA: boolean; factC: boolean; factD: boolean };
      const predicates = [
        { id: tpl.rawClues[0].id, satisfies: (w: SimpleWorld) => w.claimA },
        { id: tpl.rawClues[1].id, satisfies: (w: SimpleWorld) => !w.claimA },
        { id: tpl.rawClues[2].id, satisfies: (w: SimpleWorld) => w.factC },
        { id: tpl.rawClues[3].id, satisfies: (w: SimpleWorld) => w.factD },
      ];
      const allWorlds: SimpleWorld[] = [];
      for (const a of [false, true]) {
        for (const c of [false, true]) {
          for (const d of [false, true]) {
            allWorlds.push({ claimA: a, factC: c, factD: d });
          }
        }
      }
      const witness = verifyUniqueContradictionWitness(
        predicates,
        tpl.conflictPair,
        { claimA: true, factC: true, factD: true },
        { claimA: false, factC: true, factD: true },
        allWorlds
      );
      expect(witness.valid, `法庭題 ${tpl.templateId} 雙見證驗證失敗：${witness.errors.join(';')}`).toBe(
        true
      );
      const built = buildVerifiedContradictionQuestionFromTemplate(tpl, rng);
      expect(built.witnessVerified).toBe(true);
      expect(validateContradictionCourtQuestion(built).valid).toBe(true);
    }

    let prevDominoIds = new Set<string>();
    let prevCourtIds = new Set<string>();
    const seenDomino = new Set<string>();
    const seenCourt = new Set<string>();

    for (let r = 0; r < STRESS_ROUNDS; r += 1) {
      const round = generateScience4bU1Stage5Round({ rng, storage: store.adapter });
      expect(round.tasks).toHaveLength(4);

      const dominos = round.tasks.filter((t) => t.kind === 'causal_domino');
      const courts = round.tasks.filter((t) => t.kind === 'contradiction_court');
      expect(dominos).toHaveLength(2);
      expect(courts).toHaveLength(2);

      const dIds = dominos.map((d) => d.templateId);
      const cIds = courts.map((c) => c.templateId);
      expect(new Set(dIds).size).toBe(2);
      expect(new Set(cIds).size).toBe(2);

      for (const id of dIds) {
        expect(prevDominoIds.has(id), `第 ${r + 1} 輪因果骨牌出現相鄰重複 ${id}`).toBe(false);
        seenDomino.add(id);
      }
      for (const id of cIds) {
        expect(prevCourtIds.has(id), `第 ${r + 1} 輪矛盾法庭出現相鄰重複 ${id}`).toBe(false);
        seenCourt.add(id);
      }
      prevDominoIds = new Set(dIds);
      prevCourtIds = new Set(cIds);

      for (const d of dominos) {
        const res = validateCausalDominoQuestion(d);
        expect(res.valid, `骨牌驗證失敗：${res.errors.join(';')}`).toBe(true);
        for (const st of d.shuffledSteps) {
          if (st.tag) {
            expect(st.tag).not.toMatch(FORBIDDEN_DOMINO_TAG);
          }
        }
      }

      for (const c of courts) {
        const res = validateContradictionCourtQuestion(c);
        expect(res.valid, `法庭驗證失敗：${res.errors.join(';')}`).toBe(true);
        expect(c.witnessVerified).toBe(true);
        for (const cl of c.clues) {
          expect(cl.speaker ?? '').toMatch(NEUTRAL_COURT_SPEAKER);
          expect(cl.speaker ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
          expect(cl.badgeText ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
        }
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
    expect(seenDomino.size).toBe(SCIENCE_4B_U1_POOL_AUDIT.stage5DominoTotal);
    expect(seenCourt.size).toBe(SCIENCE_4B_U1_POOL_AUDIT.stage5CourtTotal);
  });
});

describe('南一四下自然 U1 大廳、Emblem 與全 5 關元件渲染與首錯互動測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Science4bU1Hub、Science4bU1EmblemSvg 與 STAGE_COMPONENTS 匯出契約與無障礙規則全數過關', () => {
    expect(Object.keys(SCIENCE_4B_U1_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(Science4bU1EmblemSvg),
          React.createElement(Science4bU1Hub, {
            unit: g4s2ScienceU1Manifest,
            onSelectStage,
          })
        ),
      })
    );

    expect(screen.getByTestId('g4s2-sci-u1-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('g4s2-sci-u1-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'g4s2U1ForcesMechaSub');
    const heroImg = heroArt.querySelector('img');
    expect(heroImg).not.toBeNull();
    expect(heroImg).toHaveAttribute('draggable', 'false');

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`g4s2-sci-u1-enter-stage-${s}`);
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${s}`);
    }

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_SLASH_FRACTION);
  });

  it('關卡 1～4 互動流程：首錯保留選取不洩答、紀錄 g4s2 註冊迷思標籤、通關解鎖徽章與無違規屬性', () => {
    const stages = [
      { id: 'stage-1', Comp: Science4bU1Stage1, seed: 5101 },
      { id: 'stage-2', Comp: Science4bU1Stage2, seed: 5102 },
      { id: 'stage-3', Comp: Science4bU1Stage3, seed: 5103 },
      { id: 'stage-4', Comp: Science4bU1Stage4, seed: 5104 },
    ] as const;

    for (const { id, Comp, seed } of stages) {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(Comp, {
            unit: g4s2ScienceU1Manifest,
            onBackToHub: vi.fn(),
            onNextStage: vi.fn(),
            rng: createSeededRng(seed),
          }),
        })
      );

      startMissionIfOpen();

      // 驗證零巢狀按鈕、零 tooltip/title、零紅叉
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
      expect(container.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);

      // 第 1 題驗證首錯不洩答、保留選取並記誤
      const choiceBtns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-sci-u1-choice-${idx}`));
      const wrongBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'false')!;
      const correctBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'true')!;

      fireEvent.click(wrongBtn);
      fireEvent.click(screen.getByTestId('g4s2-sci-u1-submit'));

      // 首錯必須保留該選項被選取且標示琥珀框，不出現下一題按鈕
      expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
      expect(wrongBtn).toHaveAttribute('data-wrong-marked', 'true');
      expect(screen.queryByTestId('g4s2-sci-u1-next')).not.toBeInTheDocument();

      // 確認回饋列非空且不直接把正解按鈕全文爆雷出去
      const feedbackText = screen.getByTestId('engineer-feedback-bar').textContent ?? '';
      expect(feedbackText.length).toBeGreaterThan(8);
      expect(feedbackText).not.toMatch(FORBIDDEN_RED_CROSS);

      // 確認 g4s2 進度紀錄寫入註冊的 sci4b_u1_ 迷思標籤
      const midStore = loadProgressStore(window.localStorage, 'g4s2');
      const recAfterMistake = midStore.units[G4S2_SCIENCE_U1_ID]?.stages[id];
      expect(recAfterMistake).toBeDefined();
      expect(recAfterMistake.totalMistakes).toBeGreaterThanOrEqual(1);
      expect(
        Object.keys(recAfterMistake.mistakeReasons).every(
          (k) => Boolean(G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[k])
        )
      ).toBe(true);

      // 改選正解並順利完成 5 題
      fireEvent.click(correctBtn);
      fireEvent.click(screen.getByTestId('g4s2-sci-u1-submit'));
      fireEvent.click(screen.getByTestId('g4s2-sci-u1-next'));

      for (let step = 1; step < 5; step += 1) {
        const btns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-sci-u1-choice-${idx}`));
        const okBtn = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(okBtn);
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-submit'));
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-next'));
      }

      // 過關後顯示 RuleBanner 與「再挑戰一輪新題目」且解鎖徽章
      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(document.getElementById('btn-rule-replay-new')).toBeInTheDocument();

      const doneStore = loadProgressStore(window.localStorage, 'g4s2');
      expect(doneStore.units[G4S2_SCIENCE_U1_ID]?.stages[id]?.badgeUnlocked).toBe(true);

      unmount();
    }
  });

  it('關卡 5 互動流程：完整通關 2 題因果骨牌 ＋ 2 題矛盾法庭（含首錯驗證、解鎖徽章與零違規）', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(Science4bU1Stage5, {
          unit: g4s2ScienceU1Manifest,
          onBackToHub: vi.fn(),
          rng: createSeededRng(5105),
        }),
      })
    );

    startMissionIfOpen();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);

    for (let step = 0; step < 4; step += 1) {
      const cdBoard = screen.queryByTestId('cd-board');
      if (cdBoard) {
        const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as [
          string,
          string,
          string,
          string,
        ];
        const findCardByStepId = (stepId: string) => {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cd-card-${code}`);
            if (btn.getAttribute('data-step-id') === stepId) return btn;
          }
          throw new Error(`找不到步驟卡 ${stepId}`);
        };

        // 首題驗證排反前兩張觸發琥珀框與記誤
        if (step === 0) {
          fireEvent.click(findCardByStepId(correctOrder[1]));
          fireEvent.click(findCardByStepId(correctOrder[0]));
          fireEvent.click(findCardByStepId(correctOrder[2]));
          fireEvent.click(findCardByStepId(correctOrder[3]));
          fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-submit'));
          expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'true');
          expect(screen.queryByTestId('g4s2-sci-u1-s5-next')).not.toBeInTheDocument();
          fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-reset'));
        }

        for (const sid of correctOrder) {
          fireEvent.click(findCardByStepId(sid));
        }
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('骨牌全數漂亮推倒');
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-next'));
      } else {
        const ccBoard = screen.getByTestId('cc-board');
        const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [
          string,
          string,
        ];

        // 驗證矛盾法庭首錯（選對衝突對但故意選錯理由）保留選取並記誤
        if (step === 1) {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cc-clue-${code}`);
            const cid = btn.getAttribute('data-clue-id')!;
            if (cid === cA || cid === cB) fireEvent.click(btn);
          }
          const wrongReason = [0, 1, 2]
            .map((i) => screen.getByTestId(`cc-reason-${i}`))
            .find((b) => b.getAttribute('data-correct') === 'false')!;
          fireEvent.click(wrongReason);
          fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-submit'));
          expect(screen.queryByTestId('g4s2-sci-u1-s5-next')).not.toBeInTheDocument();
          expect(wrongReason).toHaveAttribute('aria-pressed', 'true');
        } else {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cc-clue-${code}`);
            const cid = btn.getAttribute('data-clue-id')!;
            if (cid === cA || cid === cB) fireEvent.click(btn);
          }
        }

        const okReason = [0, 1, 2]
          .map((i) => screen.getByTestId(`cc-reason-${i}`))
          .find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('矛盾法庭破案成功');
        fireEvent.click(screen.getByTestId('g4s2-sci-u1-s5-next'));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const store = loadProgressStore(window.localStorage, 'g4s2');
    const s5Rec = store.units[G4S2_SCIENCE_U1_ID]?.stages['stage-5'];
    expect(s5Rec?.badgeUnlocked).toBe(true);
    expect(s5Rec?.mistakeReasons['sci4b_u1_domino_order']).toBeGreaterThanOrEqual(1);
    expect(s5Rec?.mistakeReasons['sci4b_u1_court_conflict']).toBeGreaterThanOrEqual(1);
  });
});
