import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
} from '../../components/thinking/thinkingGamesEngine';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import { g4s2AudioTestBridge } from '../english-shared/EnglishG4s2Audio';
import {
  ENGLISH_4B_U1_STAGE_COMPONENTS,
  English4bU1Badges,
  English4bU1EmblemSvg,
  English4bU1Hub,
  English4bU1Stage1,
  English4bU1Stage2,
  English4bU1Stage3,
  English4bU1Stage4,
  English4bU1Stage5,
  G4S2_ENGLISH_U1_ID,
  G4S2_ENGLISH_U1_MISCONCEPTION_TAGS,
  G4S2_ENGLISH_U1_MISCONCEPTIONS,
  G4S2_ENGLISH_U1_STAGES,
  g4s2EnglishU1Manifest,
} from './index';
import {
  CORE_ROOMS,
  CORE_ROOM_MAP,
  ENGLISH_4B_U1_POOL_AUDIT,
  ENGLISH_4B_U1_STAGE1_POOL_FOR_AUDIT,
  ENGLISH_4B_U1_STAGE2_POOL_FOR_AUDIT,
  ENGLISH_4B_U1_STAGE3_POOL_FOR_AUDIT,
  ENGLISH_4B_U1_STAGE4_TEMPLATES_FOR_AUDIT,
  ENGLISH_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  ENGLISH_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  buildVerifiedEnglish4bU1CourtQuestion,
  evaluateEnglish4bU1Choice,
  evaluateEnglish4bU1Stage1Pick,
  evaluateEnglish4bU1Stage4Sentence,
  generateEnglish4bU1Stage1Round,
  generateEnglish4bU1Stage2Round,
  generateEnglish4bU1Stage3Round,
  generateEnglish4bU1Stage4Round,
  generateEnglish4bU1Stage5Round,
  type CoreRoomId,
} from './english4bU1Engine';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TRADEMARKS =
  /樂高|LEGO|Disney|迪士尼|Barbie|芭比|IKEA|宜家|Pokemon|寶可夢|柯南|Conan|哆啦A夢|Hello Kitty/i;
const FORBIDDEN_STAGE3_GRAMMAR =
  /\b(was|were|did|didn't|went|ate|saw|will|won't|going to|bigger|smaller|better|worse|taller|faster|more\s+\w+\s+than)\b/i;
const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const FORBIDDEN_DOMINO_TAG = /起點|結果|第1步|第2步|第3步|第4步|開頭|結尾|第一步|最後/;
const NEUTRAL_COURT_SPEAKER = /^線索卡・(星狐偵探|小光隊員|小安隊員|阿樂隊員)$/;
const FORBIDDEN_COURT_SPOILER = /錯誤|迷思|假消息|正確|糊塗|說謊|撒謊|造假|失實|胡說|假情報|騙人/;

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
    g4s2EnglishU1Manifest.title,
    g4s2EnglishU1Manifest.themeTitle,
    g4s2EnglishU1Manifest.description,
    g4s2EnglishU1Manifest.hubLabel ?? '',
    g4s2EnglishU1Manifest.gradeLabel,
    g4s2EnglishU1Manifest.unitCode,
  ];
  for (const s of G4S2_ENGLISH_U1_STAGES) {
    texts.push(s.sectionCode, s.title, s.subtitle, s.ruleSummary, s.badge.name, s.badge.subtitle);
  }
  for (const m of G4S2_ENGLISH_U1_MISCONCEPTIONS) {
    texts.push(m.stageTitle, m.misconception, m.parentPromptPlain, String(m.parentPrompt));
  }
  for (const entry of Object.values(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS)) {
    texts.push(entry.label, entry.tip);
  }
  for (const q of ENGLISH_4B_U1_STAGE1_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.promptZh, q.clueZh, q.audioTextEn, q.audioAriaLabel, q.solvedSentenceEn, q.successFeedback);
  }
  for (const q of ENGLISH_4B_U1_STAGE2_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.promptZh, q.questionEn, q.characterNameEn, q.characterRoleZh, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of ENGLISH_4B_U1_STAGE3_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.promptZh, q.targetWord, q.targetZh, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.audioExampleEn ?? '', o.wrongHint);
  }
  for (const t of ENGLISH_4B_U1_STAGE4_TEMPLATES_FOR_AUDIT) {
    texts.push(
      t.badgeLabel,
      t.promptZh,
      t.promptAudioEn,
      t.promptBubbleZh,
      t.expectedSentence,
      t.expectedZh,
      t.successFeedback,
      ...t.expectedTokens,
      ...t.distractors
    );
  }
  for (const d of ENGLISH_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
    texts.push(d.chainBadge, d.chainTitle, d.summaryText, d.solvedSentenceEn, ...d.slotHints);
    for (const st of d.orderedSteps) texts.push(st.tag ?? '', st.text);
  }
  for (const c of ENGLISH_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
    texts.push(c.caseBadge, c.caseTitle, c.resolutionSummary, c.correctedSentenceEn);
    for (const cl of c.rawClues) texts.push(cl.speaker ?? '', cl.badgeText ?? '', cl.text);
    for (const r of c.rawReasons) texts.push(r.text);
  }
  return texts;
}

function collectAllPureEnglishAudioTexts(): string[] {
  const audios: string[] = [];
  for (const r of CORE_ROOMS) {
    audios.push(r.en, r.sampleSentenceEn);
  }
  for (const q of ENGLISH_4B_U1_STAGE1_POOL_FOR_AUDIT) {
    audios.push(q.audioTextEn, q.solvedSentenceEn);
  }
  for (const q of ENGLISH_4B_U1_STAGE2_POOL_FOR_AUDIT) {
    audios.push(q.questionEn);
    const correct = q.options.find((o) => o.isCorrect);
    if (correct) audios.push(correct.label);
  }
  for (const q of ENGLISH_4B_U1_STAGE3_POOL_FOR_AUDIT) {
    audios.push(q.targetWord);
    for (const o of q.options) {
      if (o.audioExampleEn) audios.push(o.audioExampleEn);
    }
  }
  for (const t of ENGLISH_4B_U1_STAGE4_TEMPLATES_FOR_AUDIT) {
    audios.push(t.promptAudioEn, t.expectedSentence);
  }
  for (const d of ENGLISH_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
    audios.push(d.solvedSentenceEn);
  }
  for (const c of ENGLISH_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
    audios.push(c.correctedSentenceEn);
  }
  return audios;
}

function assertUniqueSvgDefIds(container: HTMLElement) {
  const defsEls = Array.from(container.querySelectorAll('svg defs [id]'));
  const ids = defsEls.map((el) => el.getAttribute('id') ?? '').filter(Boolean);
  expect(new Set(ids).size, `偵測到重複 SVG <defs> ID：${ids.join(', ')}`).toBe(ids.length);
}

function startMissionIfOpen() {
  const startBtn = document.getElementById('btn-mission-start');
  if (startBtn) fireEvent.click(startBtn);
}

describe('康軒四下英語 Unit 1《小小偵探屋探案》（g4s2_english_u1）純邏輯引擎與 40 輪壓力測試', () => {
  it('Manifest、5 關卡標題與副標長度、5 迷思引導與 eng4b_u1_ 標籤註冊契約全數合規', () => {
    expect(G4S2_ENGLISH_U1_ID).toBe('g4s2_english_u1');
    expect(g4s2EnglishU1Manifest.id).toBe('g4s2_english_u1');
    expect(g4s2EnglishU1Manifest.semesterId).toBe('g4s2');
    expect(g4s2EnglishU1Manifest.subject).toBe('english');
    expect(g4s2EnglishU1Manifest.subjectLabel).toBe('英語');
    expect(g4s2EnglishU1Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2EnglishU1Manifest.unitCode).toBe('Unit 1');
    expect(g4s2EnglishU1Manifest.title).toBe('居家空間');
    expect(g4s2EnglishU1Manifest.themeTitle).toBe('小小偵探屋探案');
    expect(g4s2EnglishU1Manifest.hubLabel).toBe('偵探屋');
    expect(g4s2EnglishU1Manifest.accentColor).toBe('#4f46e5');
    expect(Boolean(g4s2EnglishU1Manifest.themeKey)).toBe(true);

    expect(G4S2_ENGLISH_U1_STAGES).toHaveLength(5);
    expect(G4S2_ENGLISH_U1_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (const stage of G4S2_ENGLISH_U1_STAGES) {
      expect(stage.badge.kind).toBe('english');
      expect(stage.title.length, `${stage.id} 標題須精簡於 8 字內`).toBeLessThanOrEqual(8);
      expect(stage.subtitle.length, `${stage.id} 副標須於 12 至 20 字內`).toBeLessThanOrEqual(20);
      expect(stage.subtitle.length).toBeGreaterThanOrEqual(12);
    }

    expect(G4S2_ENGLISH_U1_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_ENGLISH_U1_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(15);
    }

    for (const tagKey of Object.keys(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS)) {
      expect(tagKey.startsWith('eng4b_u1_')).toBe(true);
    }
    for (const usedTag of ENGLISH_4B_U1_POOL_AUDIT.allMisconceptionTagsUsed) {
      expect(usedTag.startsWith('eng4b_u1_')).toBe(true);
      expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[usedTag], `缺少迷思標籤：${usedTag}`).toBeDefined();
      expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[usedTag].label.length).toBeGreaterThan(3);
      expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[usedTag].tip.length).toBeGreaterThan(8);
    }

    expect(ENGLISH_4B_U1_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(8);
    expect(ENGLISH_4B_U1_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(8);
    expect(ENGLISH_4B_U1_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(8);
    expect(ENGLISH_4B_U1_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(8);
    expect(ENGLISH_4B_U1_POOL_AUDIT.stage5DominoTotal).toBeGreaterThanOrEqual(6);
    expect(ENGLISH_4B_U1_POOL_AUDIT.stage5CourtTotal).toBeGreaterThanOrEqual(4);
  });

  it('全單元靜態題庫與音訊字串：零紅叉、零斜線數字、零商標、零超綱語法、音訊純英文零中文', () => {
    const allTexts = collectAllStaticTexts();
    expect(allTexts.length).toBeGreaterThan(180);
    for (const text of allTexts) {
      expect(text, `出現紅叉：${text}`).not.toMatch(FORBIDDEN_RED_CROSS);
      expect(text, `出現斜線數字：${text}`).not.toMatch(FORBIDDEN_SLASH_FRACTION);
      expect(text, `出現商標詞：${text}`).not.toMatch(FORBIDDEN_TRADEMARKS);
      expect(text, `出現超綱文法（Stage III）：${text}`).not.toMatch(FORBIDDEN_STAGE3_GRAMMAR);
    }

    const audioTexts = collectAllPureEnglishAudioTexts();
    expect(audioTexts.length).toBeGreaterThan(50);
    for (const en of audioTexts) {
      expect(en.trim().length).toBeGreaterThan(1);
      expect(en, `英文音訊含中文字元：${en}`).not.toMatch(CJK_PATTERN);
    }
  });

  it(`關卡 1～4 各 ${STRESS_ROUNDS} 輪壓力測試：相鄰輪 0 重複、g4s2 牌庫隔離、選項零重複、防破梗驗證`, () => {
    // Stage 1 壓力測試
    {
      const rng = createSeededRng(81001);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = generateEnglish4bU1Stage1Round({ rng, storage: store.adapter });
        expect(round).toHaveLength(4);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `關卡 1 第 ${r + 1} 輪相鄰重複 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          // 聽音題防破梗：題幹與 ariaLabel 不洩漏目標英文房名或中文房名
          if (q.mode === 'listen') {
            const meta = CORE_ROOM_MAP[q.targetRoomId];
            expect(q.promptZh.toLowerCase()).not.toContain(meta.en);
            expect(q.clueZh.toLowerCase()).not.toContain(meta.en);
            expect(q.clueZh).not.toContain(meta.zh);
            expect(q.audioAriaLabel.toLowerCase()).not.toContain(meta.en);
          }
          const ok = evaluateEnglish4bU1Stage1Pick(q, q.targetRoomId);
          expect(ok.passed).toBe(true);
          for (const room of CORE_ROOMS) {
            if (room.id === q.targetRoomId) continue;
            const wrong = evaluateEnglish4bU1Stage1Pick(q, room.id);
            expect(wrong.passed).toBe(false);
            expect(wrong.feedbackText.length).toBeGreaterThan(8);
            expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[wrong.misconceptionTag]).toBeDefined();
          }
        }
      }
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage1Total);
    }

    // Stage 2 壓力測試
    {
      const rng = createSeededRng(81002);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = generateEnglish4bU1Stage2Round({ rng, storage: store.adapter });
        expect(round).toHaveLength(4);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `關卡 2 第 ${r + 1} 輪相鄰重複 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
          const corrects = q.options.filter((o) => o.isCorrect);
          expect(corrects).toHaveLength(1);

          const ok = evaluateEnglish4bU1Choice(
            q.options,
            corrects[0].id,
            q.successFeedback,
            'eng4b_u1_pronoun_agreement'
          );
          expect(ok.passed).toBe(true);
          for (const w of q.options.filter((o) => !o.isCorrect)) {
            const wrong = evaluateEnglish4bU1Choice(
              q.options,
              w.id,
              q.successFeedback,
              'eng4b_u1_pronoun_agreement'
            );
            expect(wrong.passed).toBe(false);
            expect(wrong.feedbackText.length).toBeGreaterThan(8);
            expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[wrong.misconceptionTag]).toBeDefined();
          }
        }
      }
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage2Total);
    }

    // Stage 3 壓力測試
    {
      const rng = createSeededRng(81003);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = generateEnglish4bU1Stage3Round({ rng, storage: store.adapter });
        expect(round).toHaveLength(4);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `關卡 3 第 ${r + 1} 輪相鄰重複 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          // 防破梗：目標字不可出現在題幹或任何選項文字中
          expect(q.promptZh.toLowerCase()).not.toContain(q.targetWord.toLowerCase());
          const labels = q.options.map((o) => o.label);
          expect(new Set(labels).size).toBe(q.options.length);
          for (const opt of q.options) {
            expect(opt.label.toLowerCase()).not.toContain(q.targetWord.toLowerCase());
            expect((opt.audioExampleEn ?? '').toLowerCase()).not.toBe(q.targetWord.toLowerCase());
          }
          const corrects = q.options.filter((o) => o.isCorrect);
          expect(corrects).toHaveLength(1);
        }
      }
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage3Total);
    }

    // Stage 4 壓力測試
    {
      const rng = createSeededRng(81004);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = generateEnglish4bU1Stage4Round({ rng, storage: store.adapter });
        expect(round).toHaveLength(4);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `關卡 4 第 ${r + 1} 輪相鄰重複 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          expect(q.expectedTokens).toHaveLength(4);
          expect(q.tileBank).toHaveLength(6);
          expect(new Set(q.tileBank.map((t) => t.id)).size).toBe(6);
          expect(new Set(q.tileBank.map((t) => t.text)).size).toBe(6);

          const orderedIds = q.expectedTokens.map(
            (tok) => q.tileBank.find((t) => t.text === tok)!.id
          );
          expect(evaluateEnglish4bU1Stage4Sentence(q, orderedIds).passed).toBe(true);

          // 驗證未放滿回傳 incomplete
          expect(evaluateEnglish4bU1Stage4Sentence(q, [orderedIds[0], null, null, null]).reasonKey).toBe(
            'incomplete'
          );

          // 驗證倒排語序觸發 wrong_order
          const swapped = [orderedIds[1], orderedIds[0], orderedIds[2], orderedIds[3]];
          const swapRes = evaluateEnglish4bU1Stage4Sentence(q, swapped);
          expect(swapRes.passed).toBe(false);
          expect(G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[swapRes.misconceptionTag]).toBeDefined();

          // 驗證若含誘答代名詞會觸發 wrong_pronoun
          if (q.distractorPronoun) {
            const badPronounId = q.tileBank.find((t) => t.text === q.distractorPronoun)!.id;
            const badRes = evaluateEnglish4bU1Stage4Sentence(q, [
              badPronounId,
              orderedIds[1],
              orderedIds[2],
              orderedIds[3],
            ]);
            expect(badRes.passed).toBe(false);
            expect(badRes.reasonKey).toBe('wrong_pronoun');
            expect(badRes.misconceptionTag).toBe('eng4b_u1_pronoun_agreement');
          }
        }
      }
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage4Total);
    }
  });

  it(`關卡 5（2 骨牌＋1 法庭）${STRESS_ROUNDS} 輪壓力測試：相鄰 0 重複、洗牌不等於原序、法庭中性見證人且 witnessVerified === true`, () => {
    const rng = createSeededRng(81005);
    const store = createMemoryDeckStorage();

    for (const tpl of ENGLISH_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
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
      expect(witness.valid, `法庭題 ${tpl.templateId} 驗證失敗：${witness.errors.join(';')}`).toBe(
        true
      );
      const built = buildVerifiedEnglish4bU1CourtQuestion(tpl, rng);
      expect(built.witnessVerified).toBe(true);
      expect(validateContradictionCourtQuestion(built).valid).toBe(true);
    }

    let prevDominoIds = new Set<string>();
    let prevCourtIds = new Set<string>();
    const seenDomino = new Set<string>();
    const seenCourt = new Set<string>();

    for (let r = 0; r < STRESS_ROUNDS; r += 1) {
      const round = generateEnglish4bU1Stage5Round({ rng, storage: store.adapter });
      expect(round.tasks).toHaveLength(3);
      expect(round.tasks.map((t) => t.kind)).toEqual([
        'causal_domino',
        'contradiction_court',
        'causal_domino',
      ]);

      const dominos = [round.tasks[0], round.tasks[2]];
      const court = round.tasks[1];

      const dIds = dominos.map((d) => d.templateId);
      expect(new Set(dIds).size).toBe(2);
      for (const id of dIds) {
        expect(prevDominoIds.has(id), `第 ${r + 1} 輪骨牌相鄰重複 ${id}`).toBe(false);
        seenDomino.add(id);
      }
      expect(prevCourtIds.has(court.templateId), `第 ${r + 1} 輪法庭相鄰重複 ${court.templateId}`).toBe(
        false
      );
      seenCourt.add(court.templateId);

      prevDominoIds = new Set(dIds);
      prevCourtIds = new Set([court.templateId]);

      for (const d of dominos) {
        expect(validateCausalDominoQuestion(d).valid).toBe(true);
        expect(d.shuffledSteps.map((s) => s.id)).not.toEqual(d.correctOrder);
        for (const st of d.shuffledSteps) {
          if (st.tag) {
            expect(st.tag).not.toMatch(FORBIDDEN_DOMINO_TAG);
          }
        }
      }

      expect(validateContradictionCourtQuestion(court).valid).toBe(true);
      expect(court.witnessVerified).toBe(true);
      for (const cl of court.clues) {
        expect(cl.speaker ?? '').toMatch(NEUTRAL_COURT_SPEAKER);
        expect(cl.speaker ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
        expect(cl.badgeText ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
    expect(seenDomino.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage5DominoTotal);
    expect(seenCourt.size).toBe(ENGLISH_4B_U1_POOL_AUDIT.stage5CourtTotal);
  });
});

describe('康軒四下英語 Unit 1 大廳、徽章櫃、Emblem 與全 5 關 RTL 互動與語音合規測試', () => {
  let speakSpy: MockInstance<typeof g4s2AudioTestBridge.speakEnglish>;

  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
    speakSpy = vi.spyOn(g4s2AudioTestBridge, 'speakEnglish').mockReturnValue(true);
  });

  afterEach(() => {
    speakSpy.mockRestore();
  });

  it('English4bU1Hub、English4bU1EmblemSvg、English4bU1Badges 與 STAGE_COMPONENTS 契約、零自動播放與唯一 SVG defs ID', () => {
    expect(Object.keys(ENGLISH_4B_U1_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(English4bU1Badges).toBeDefined();

    const onSelectStage = vi.fn();
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(English4bU1EmblemSvg),
          React.createElement(English4bU1EmblemSvg),
          React.createElement(English4bU1Hub, {
            unit: g4s2EnglishU1Manifest,
            onSelectStage,
          })
        ),
      })
    );

    // 掛載零自動播放
    expect(speakSpy).not.toHaveBeenCalled();

    expect(screen.getByTestId('g4s2-eng-u1-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('g4s2-eng-u1-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'g4s2U1RoomsDetectiveHouse');
    const heroImg = heroArt.querySelector('img');
    expect(heroImg).not.toBeNull();
    expect(heroImg).toHaveAttribute('draggable', 'false');

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`g4s2-eng-u1-enter-stage-${s}`);
      expect(btn).toBeInTheDocument();
      expect(btn.id).toBe(`btn-g4s2-eng-u1-enter-stage-${s}`);
      const subtitleEl = btn.querySelector('p');
      expect(subtitleEl).not.toBeNull();
      expect(subtitleEl?.className ?? '').not.toContain('truncate');

      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${s}`);

      const badgeSlot = screen.getByTestId(`g4s2-eng-u1-badge-slot-stage-${s}`);
      expect(badgeSlot).toBeInTheDocument();
      expect(badgeSlot).toHaveAttribute('data-unlocked', 'false');
    }

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_SLASH_FRACTION);
    assertUniqueSvgDefIds(container);
  });

  it('關卡 1【剖面屋尋蹤】：零自動播放、手動小喇叭純英播音、首錯保留選取不破梗、記誤 g4s2 不污染 g4s1 與通關解鎖', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(English4bU1Stage1, {
          unit: g4s2EnglishU1Manifest,
          onBackToHub: vi.fn(),
          onNextStage: vi.fn(),
          rng: createSeededRng(9101),
        }),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();
    startMissionIfOpen();
    expect(speakSpy).not.toHaveBeenCalled();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    assertUniqueSvgDefIds(container);

    // 手動點擊小喇叭才觸發純英文發音
    const audioBtn = screen.getByTestId('g4s2-eng-u1-s1-audio');
    fireEvent.click(audioBtn);
    expect(speakSpy).toHaveBeenCalledTimes(1);
    const spokenText = speakSpy.mock.calls[0][0] as string;
    expect(spokenText).not.toMatch(CJK_PATTERN);

    const root = screen.getByTestId('g4s2-eng-u1-stage-1-root');
    const mode = root.getAttribute('data-mode');
    const targetRoomId = root.getAttribute('data-target-room') as CoreRoomId;
    if (mode === 'listen') {
      // 聽音題作答前絕不在畫面洩漏目標英文單字
      expect((container.textContent ?? '').toLowerCase()).not.toContain(
        CORE_ROOM_MAP[targetRoomId].en
      );
    }

    // 首錯：選錯房間保留選取、琥珀引導、不進下一題、寫入 g4s2 不污染 g4s1
    const wrongRoomId = CORE_ROOMS.find((r) => r.id !== targetRoomId)!.id;
    const wrongBtn = screen.getByTestId(`g4s2-eng-u1-s1-room-${wrongRoomId}`);
    const correctBtn = screen.getByTestId(`g4s2-eng-u1-s1-room-${targetRoomId}`);

    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s1-submit'));

    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-wrong-marked', 'true');
    expect(screen.queryByTestId('g4s2-eng-u1-s1-next')).not.toBeInTheDocument();

    const feedbackBar = screen.getByTestId('engineer-feedback-bar');
    expect(feedbackBar.className).toContain('bg-amber-100');
    expect(feedbackBar.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);

    const midG4s2 = loadProgressStore(window.localStorage, 'g4s2');
    expect(midG4s2.units[G4S2_ENGLISH_U1_ID]?.stages['stage-1']?.totalMistakes).toBe(1);
    const midG4s1 = loadProgressStore(window.localStorage, 'g4s1');
    expect(midG4s1.units[G4S2_ENGLISH_U1_ID]).toBeUndefined();

    // 改選正解後解鎖完整例句小喇叭並完成全 4 題
    fireEvent.click(correctBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s1-submit'));
    expect(screen.getByTestId('g4s2-eng-u1-s1-solved-audio')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s1-next'));

    for (let step = 1; step < 4; step += 1) {
      const target = screen
        .getByTestId('g4s2-eng-u1-stage-1-root')
        .getAttribute('data-target-room')!;
      fireEvent.click(screen.getByTestId(`g4s2-eng-u1-s1-room-${target}`));
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s1-submit'));
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s1-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const doneG4s2 = loadProgressStore(window.localStorage, 'g4s2');
    expect(doneG4s2.units[G4S2_ENGLISH_U1_ID]?.stages['stage-1']?.badgeUnlocked).toBe(true);
  });

  it('關卡 2【問答定位儀】：零自動播放、手動點聽問句與答句、作答前零 sublabel 破梗、首錯記誤與通關', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(English4bU1Stage2, {
          unit: g4s2EnglishU1Manifest,
          onBackToHub: vi.fn(),
          onNextStage: vi.fn(),
          rng: createSeededRng(9102),
        }),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();
    startMissionIfOpen();
    expect(speakSpy).not.toHaveBeenCalled();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    assertUniqueSvgDefIds(container);

    // 手動聽英文問句
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-question-audio'));
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0] as string).not.toMatch(CJK_PATTERN);

    // 作答前選項內無 <p> 中文 sublabel 破梗
    const choiceBtns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-eng-u1-s2-choice-${idx}`));
    for (const btn of choiceBtns) {
      expect(btn.querySelector('p')).toBeNull();
    }

    const wrongBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'false')!;
    const okBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'true')!;

    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-submit'));
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-wrong-marked', 'true');
    expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');

    fireEvent.click(okBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-submit'));
    const solvedAudio = screen.getByTestId('g4s2-eng-u1-s2-solved-audio');
    fireEvent.click(solvedAudio);
    expect(speakSpy).toHaveBeenCalledTimes(2);
    expect(speakSpy.mock.calls[1][0] as string).not.toMatch(CJK_PATTERN);

    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-next'));
    for (let step = 1; step < 4; step += 1) {
      const btns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-eng-u1-s2-choice-${idx}`));
      const right = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-submit'));
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s2-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const done = loadProgressStore(window.localStorage, 'g4s2');
    expect(done.units[G4S2_ENGLISH_U1_ID]?.stages['stage-2']?.badgeUnlocked).toBe(true);
    expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U1_ID]).toBeUndefined();
  });

  it('關卡 3【th 聲紋辨識台】：零自動播放、作答前嚴格隱藏目標字、手動聽目標與參考字、首錯引導與通關', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(English4bU1Stage3, {
          unit: g4s2EnglishU1Manifest,
          onBackToHub: vi.fn(),
          onNextStage: vi.fn(),
          rng: createSeededRng(9103),
        }),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();
    startMissionIfOpen();
    expect(speakSpy).not.toHaveBeenCalled();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    assertUniqueSvgDefIds(container);

    // 作答前顯示 ??? 且小喇叭 aria-label 嚴格中性不洩漏目標字
    expect(screen.getByTestId('g4s2-eng-u1-s3-word-display')).toHaveTextContent('???');
    const targetAudioBtn = screen.getByTestId('g4s2-eng-u1-s3-target-audio');
    expect(targetAudioBtn).toHaveAttribute('aria-label', '聽 th 單字發音');

    fireEvent.click(targetAudioBtn);
    expect(speakSpy).toHaveBeenCalledTimes(1);
    const targetWordSpoken = speakSpy.mock.calls[0][0] as string;
    expect(targetWordSpoken).not.toMatch(CJK_PATTERN);
    // 目標字在作答前不可洩漏在畫面任何角落
    expect((container.textContent ?? '').toLowerCase()).not.toContain(
      targetWordSpoken.toLowerCase()
    );

    // 手動點選第 1 個選項旁的 sibling 小喇叭
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-opt-audio-0'));
    expect(speakSpy).toHaveBeenCalledTimes(2);
    expect(speakSpy.mock.calls[1][0] as string).not.toMatch(CJK_PATTERN);

    const getChoiceButtons = () => {
      const list: HTMLElement[] = [];
      for (let i = 0; i < 4; i += 1) {
        const el = screen.queryByTestId(`g4s2-eng-u1-s3-choice-${i}`);
        if (el) list.push(el);
      }
      return list;
    };

    const firstBtns = getChoiceButtons();
    const wrongBtn = firstBtns.find((b) => b.getAttribute('data-correct') === 'false')!;
    const okBtn = firstBtns.find((b) => b.getAttribute('data-correct') === 'true')!;

    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-submit'));
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-wrong-marked', 'true');
    expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');

    fireEvent.click(okBtn);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-submit'));
    // 答對後才解密顯示目標字
    expect(screen.getByTestId('g4s2-eng-u1-s3-word-display').textContent?.toLowerCase()).toContain(
      targetWordSpoken.toLowerCase()
    );
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-next'));

    for (let step = 1; step < 4; step += 1) {
      const btns = getChoiceButtons();
      const right = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-submit'));
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s3-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const done = loadProgressStore(window.localStorage, 'g4s2');
    expect(done.units[G4S2_ENGLISH_U1_ID]?.stages['stage-3']?.badgeUnlocked).toBe(true);
    expect(done.units[G4S2_ENGLISH_U1_ID]?.stages['stage-3']?.mistakeReasons['eng4b_u1_th_voicing_confusion']).toBe(1);
    expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U1_ID]).toBeUndefined();
  });

  it('關卡 4【線索紙條組句】：零打字點選組句、點槽退回、首錯保留與琥珀診斷、解鎖整句發音與通關', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(English4bU1Stage4, {
          unit: g4s2EnglishU1Manifest,
          onBackToHub: vi.fn(),
          onNextStage: vi.fn(),
          rng: createSeededRng(9104),
        }),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();
    startMissionIfOpen();
    expect(speakSpy).not.toHaveBeenCalled();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    assertUniqueSvgDefIds(container);

    // 手動聽情境英文提示
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-prompt-audio'));
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0] as string).not.toMatch(CJK_PATTERN);

    const clickTileByToken = (tok: string) => {
      const tileBtns = Array.from(
        container.querySelectorAll<HTMLButtonElement>('[data-testid^="g4s2-eng-u1-s4-tile-"]')
      );
      const match = tileBtns.find((b) => b.getAttribute('data-token') === tok);
      if (!match) throw new Error(`找不到字條：${tok}`);
      fireEvent.click(match);
    };

    // 第 1 題故意排顛倒前兩格觸發首錯保留與琥珀診斷
    const root = screen.getByTestId('g4s2-eng-u1-stage-4-root');
    const expected = JSON.parse(root.getAttribute('data-expected-tokens')!) as [
      string,
      string,
      string,
      string,
    ];
    clickTileByToken(expected[1]);
    clickTileByToken(expected[0]);
    clickTileByToken(expected[2]);
    clickTileByToken(expected[3]);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-submit'));

    expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
    expect(screen.queryByTestId('g4s2-eng-u1-s4-next')).not.toBeInTheDocument();
    // 槽位保留先前放置的字條，並可點擊退回重排
    expect(screen.getByTestId('g4s2-eng-u1-s4-slot-0')).toHaveAttribute('data-token', expected[1]);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-slot-0'));
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-slot-1'));
    clickTileByToken(expected[0]);
    clickTileByToken(expected[1]);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-submit'));

    // 答對後可手動點擊整句發音
    const solvedAudio = screen.getByTestId('g4s2-eng-u1-s4-solved-audio');
    fireEvent.click(solvedAudio);
    expect(speakSpy).toHaveBeenCalledTimes(2);
    expect(speakSpy.mock.calls[1][0] as string).not.toMatch(CJK_PATTERN);
    fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-next'));

    // 完成其餘 3 題
    for (let step = 1; step < 4; step += 1) {
      const toks = JSON.parse(
        screen.getByTestId('g4s2-eng-u1-stage-4-root').getAttribute('data-expected-tokens')!
      ) as [string, string, string, string];
      for (const tok of toks) {
        clickTileByToken(tok);
      }
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-submit'));
      fireEvent.click(screen.getByTestId('g4s2-eng-u1-s4-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const done = loadProgressStore(window.localStorage, 'g4s2');
    expect(done.units[G4S2_ENGLISH_U1_ID]?.stages['stage-4']?.badgeUnlocked).toBe(true);
    expect(done.units[G4S2_ENGLISH_U1_ID]?.stages['stage-4']?.totalMistakes).toBeGreaterThanOrEqual(1);
    expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U1_ID]).toBeUndefined();
  });

  it('關卡 5【偵探屋綜合破案】：2 因果骨牌 ＋ 1 矛盾法庭、零自動播放、法庭答前無錯句喇叭、答後解鎖正確句播音與徽章', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(English4bU1Stage5, {
          unit: g4s2EnglishU1Manifest,
          onBackToHub: vi.fn(),
          rng: createSeededRng(9105),
        }),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();
    startMissionIfOpen();
    expect(speakSpy).not.toHaveBeenCalled();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);

    for (let step = 0; step < 3; step += 1) {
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

        if (step === 0) {
          fireEvent.click(findCardByStepId(correctOrder[1]));
          fireEvent.click(findCardByStepId(correctOrder[0]));
          fireEvent.click(findCardByStepId(correctOrder[2]));
          fireEvent.click(findCardByStepId(correctOrder[3]));
          fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-submit'));
          expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'true');
          fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-reset'));
        }

        for (const sid of correctOrder) {
          fireEvent.click(findCardByStepId(sid));
        }
        fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-submit'));
        const dominoAudio = screen.getByTestId('g4s2-eng-u1-s5-domino-solved-audio');
        fireEvent.click(dominoAudio);
        fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-next'));
      } else {
        const ccBoard = screen.getByTestId('cc-board');
        // 矛盾法庭作答前絕不為含錯英文線索掛上小喇叭
        expect(screen.queryByTestId('g4s2-eng-u1-s5-court-solved-audio')).not.toBeInTheDocument();

        const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [
          string,
          string,
        ];
        for (const code of ['A', 'B', 'C', 'D'] as const) {
          const btn = screen.getByTestId(`cc-clue-${code}`);
          const cid = btn.getAttribute('data-clue-id')!;
          if (cid === cA || cid === cB) fireEvent.click(btn);
        }

        // 先點錯誤理由觸發記誤與保留選取
        const wrongReason = [0, 1, 2]
          .map((i) => screen.getByTestId(`cc-reason-${i}`))
          .find((b) => b.getAttribute('data-correct') === 'false')!;
        fireEvent.click(wrongReason);
        fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-submit'));
        expect(wrongReason).toHaveAttribute('aria-pressed', 'true');
        expect(screen.queryByTestId('g4s2-eng-u1-s5-court-solved-audio')).not.toBeInTheDocument();

        // 改選正確理由破案並點聽修正後正確英文句
        const okReason = [0, 1, 2]
          .map((i) => screen.getByTestId(`cc-reason-${i}`))
          .find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-submit'));

        const solvedAudio = screen.getByTestId('g4s2-eng-u1-s5-court-solved-audio');
        fireEvent.click(solvedAudio);
        const lastSpoken = speakSpy.mock.calls[speakSpy.mock.calls.length - 1][0] as string;
        expect(lastSpoken).not.toMatch(CJK_PATTERN);

        fireEvent.click(screen.getByTestId('g4s2-eng-u1-s5-next'));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const storeG4s2 = loadProgressStore(window.localStorage, 'g4s2');
    const s5Rec = storeG4s2.units[G4S2_ENGLISH_U1_ID]?.stages['stage-5'];
    expect(s5Rec?.badgeUnlocked).toBe(true);
    expect(s5Rec?.mistakeReasons['eng4b_u1_domino_order']).toBeGreaterThanOrEqual(1);
    expect(s5Rec?.mistakeReasons['eng4b_u1_court_conflict']).toBeGreaterThanOrEqual(1);

    const storeG4s1 = loadProgressStore(window.localStorage, 'g4s1');
    expect(storeG4s1.units[G4S2_ENGLISH_U1_ID]).toBeUndefined();
  });
});
