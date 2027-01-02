import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  evaluateStep1Choice,
  evaluateStep2Choice,
  shuffleFeynmanOptions,
  type FeynmanLessonSpec,
  type FeynmanRngFn,
} from '../../components/feynman/feynmanEngine';
import { G4S2_MATH_SCIENCE_FEYNMAN_LESSONS } from './g4s2MathScienceFeynman';
import type { G4s2MathScienceFeynmanLessonId } from './g4s2FeynmanTypes';

const EXPECTED_SPECS: ReadonlyArray<{
  id: G4s2MathScienceFeynmanLessonId;
  order: number;
  subject: 'math' | 'science';
  subjectLabel: '數學' | '自然';
  unitTag: string;
  theme: FeynmanLessonSpec['theme'];
}> = [
  {
    id: 'feyn_g4s2_math_u1_mul',
    order: 1,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U1 乘與除',
    theme: 'amber',
  },
  {
    id: 'feyn_g4s2_math_u1_div',
    order: 2,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U1 乘與除',
    theme: 'orange',
  },
  {
    id: 'feyn_g4s2_math_u2_quad',
    order: 3,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U2 四邊形',
    theme: 'violet',
  },
  {
    id: 'feyn_g4s2_math_u3_round',
    order: 4,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U3 概數',
    theme: 'sky',
  },
  {
    id: 'feyn_g4s2_math_u4_pattern',
    order: 5,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U4 數量規律',
    theme: 'emerald',
  },
  {
    id: 'feyn_g4s2_math_u5_decimal',
    order: 6,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U5 小數乘法',
    theme: 'crimson',
  },
  {
    id: 'feyn_g4s2_science_u1_force',
    order: 7,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U1 有趣的力',
    theme: 'teal',
  },
  {
    id: 'feyn_g4s2_science_u1_buoyancy',
    order: 8,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U1 有趣的力',
    theme: 'blue',
  },
  {
    id: 'feyn_g4s2_science_u2_anatomy',
    order: 9,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U2 昆蟲家族',
    theme: 'emerald',
  },
  {
    id: 'feyn_g4s2_science_u2_metamorphosis',
    order: 10,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U2 昆蟲家族',
    theme: 'sky',
  },
];

const RED_CROSS_RE = /[\u274c\u2716\u2717]/;
const ASCII_SLASH_NUM_RE = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TTS_API_RE = new RegExp(
  [
    'speech' + 'Synthesis',
    'Speech' + 'Synthesis' + 'Utterance',
    '\\benglish' + 'Speech\\b',
    '\\bSpeak' + 'Button\\b',
    '\\bEnglish' + 'Speech' + 'SpeedToggle\\b',
  ].join('|'),
  'i'
);

const FORBIDDEN_TRADEMARK_RE =
  /樂高|LEGO|寶可夢|Pok[eé]mon|迪士尼|Disney|鋼彈|Gundam|麥當勞|星巴克|Nike|iPhone|任天堂|Nintendo|哆啦A夢|凱蒂貓|Hello Kitty/i;

const FORBIDDEN_OUT_OF_SCOPE_RE =
  /摩擦係數|牛頓|密度公式|密度|胡克定律|虎克定律|阿基米德|重力加速度|動能|勢能|帕斯卡|壓強|二元一次|代數式|負數/;

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

function createSeededRng(seed: number): FeynmanRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('G4S2_MATH_SCIENCE_FEYNMAN_LESSONS（四下期中數理自然組 10 堂費曼課）', () => {
  it('完整收錄 10 堂課（數學 6＋自然 4），ID 唯一、order 1..10、semesterId 皆為 g4s2 且規格完全對齊', () => {
    expect(G4S2_MATH_SCIENCE_FEYNMAN_LESSONS).toHaveLength(10);

    const ids = G4S2_MATH_SCIENCE_FEYNMAN_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(10);

    const mathCount = G4S2_MATH_SCIENCE_FEYNMAN_LESSONS.filter((l) => l.subject === 'math').length;
    const scienceCount = G4S2_MATH_SCIENCE_FEYNMAN_LESSONS.filter(
      (l) => l.subject === 'science'
    ).length;
    expect(mathCount).toBe(6);
    expect(scienceCount).toBe(4);

    G4S2_MATH_SCIENCE_FEYNMAN_LESSONS.forEach((lesson, idx) => {
      const expected = EXPECTED_SPECS[idx];
      expect(lesson.id).toBe(expected.id);
      expect(lesson.semesterId).toBe('g4s2');
      expect(lesson.order).toBe(expected.order);
      expect(lesson.subject).toBe(expected.subject);
      expect(lesson.subjectLabel).toBe(expected.subjectLabel);
      expect(lesson.unitTag).toBe(expected.unitTag);
      expect(lesson.theme).toBe(expected.theme);
    });
  });

  it('完全符合既有 Schema：每題恰 3 句 statements（1 迷思）與 3 張 reasons（1 正解），文字與 ID 零重複且提示充足', () => {
    for (const lesson of G4S2_MATH_SCIENCE_FEYNMAN_LESSONS) {
      expect(lesson.title.trim().length, `${lesson.id} title 過短或過長`).toBeGreaterThanOrEqual(8);
      expect(lesson.title.trim().length, `${lesson.id} title 過長`).toBeLessThanOrEqual(22);
      expect(lesson.teaser.trim().length, `${lesson.id} teaser 過短`).toBeGreaterThanOrEqual(10);
      expect(lesson.teaser.trim().length, `${lesson.id} teaser 過長`).toBeLessThanOrEqual(22);
      expect(lesson.scenarioPrompt.trim().length).toBeGreaterThan(10);
      expect(lesson.foxIntroLine.trim().length).toBeGreaterThan(10);
      expect(lesson.teacherSummary.trim().length).toBeGreaterThan(10);

      expect(lesson.statements).toHaveLength(3);
      expect(lesson.statements.filter((s) => s.isMisconception)).toHaveLength(1);
      expect(new Set(lesson.statements.map((s) => s.id)).size).toBe(3);
      expect(new Set(lesson.statements.map((s) => s.text.trim())).size).toBe(3);

      for (const stmt of lesson.statements) {
        expect(stmt.text.trim().length).toBeGreaterThan(10);
        if (stmt.isMisconception) {
          expect(stmt.wrongHint, `${lesson.id}/${stmt.id} 迷思句 wrongHint 應為空`).toBe('');
        } else {
          expect(stmt.wrongHint.trim().length, `${lesson.id}/${stmt.id} 提示須超過 10 字`).toBeGreaterThan(10);
        }
      }

      expect(lesson.reasons).toHaveLength(3);
      expect(lesson.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      expect(new Set(lesson.reasons.map((r) => r.id)).size).toBe(3);
      expect(new Set(lesson.reasons.map((r) => r.text.trim())).size).toBe(3);

      for (const reason of lesson.reasons) {
        expect(reason.text.trim().length).toBeGreaterThan(10);
        if (reason.isCorrect) {
          expect(reason.wrongHint, `${lesson.id}/${reason.id} 正解理由 wrongHint 應為空`).toBe('');
        } else {
          expect(reason.wrongHint.trim().length, `${lesson.id}/${reason.id} 提示須超過 10 字`).toBeGreaterThan(10);
        }
      }
    }
  });

  it('Step 1／Step 2 判定與洗牌：首錯回傳專屬提示且零破梗（不含正確／迷思 ID 與原文），選對回傳總結', () => {
    for (const lesson of G4S2_MATH_SCIENCE_FEYNMAN_LESSONS) {
      const compatLesson = lesson as unknown as FeynmanLessonSpec;
      const misconception = lesson.statements.find((s) => s.isMisconception)!;
      const correctReason = lesson.reasons.find((r) => r.isCorrect)!;

      expect(evaluateStep1Choice(compatLesson, null)).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });
      expect(evaluateStep1Choice(compatLesson, 'unknown-stmt')).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });

      for (const stmt of lesson.statements.filter((s) => !s.isMisconception)) {
        const res = evaluateStep1Choice(compatLesson, stmt.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_statement');
        if (!res.passed) {
          expect(res.hintText).toBe(stmt.wrongHint);
          expect(res.hintText.trim().length).toBeGreaterThan(10);
          expect(res.hintText).not.toContain(misconception.id);
          expect(res.hintText).not.toContain(misconception.text);
        }
        expect(JSON.stringify(res)).not.toContain(misconception.id);
      }

      const step1Pass = evaluateStep1Choice(compatLesson, misconception.id);
      expect(step1Pass).toMatchObject({
        passed: true,
        reasonKey: 'caught_misconception',
      });

      expect(evaluateStep2Choice(compatLesson, null)).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });
      expect(evaluateStep2Choice(compatLesson, 'unknown-reason')).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });

      for (const reason of lesson.reasons.filter((r) => !r.isCorrect)) {
        const res = evaluateStep2Choice(compatLesson, reason.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_reason');
        if (!res.passed) {
          expect(res.hintText).toBe(reason.wrongHint);
          expect(res.hintText.trim().length).toBeGreaterThan(10);
          expect(res.hintText).not.toContain(correctReason.id);
          expect(res.hintText).not.toContain(correctReason.text);
        }
        expect(JSON.stringify(res)).not.toContain(correctReason.id);
        expect(JSON.stringify(res)).not.toContain(correctReason.text);
      }

      expect(evaluateStep2Choice(compatLesson, correctReason.id)).toMatchObject({
        passed: true,
        reasonKey: 'explained_correctly',
        summaryText: lesson.teacherSummary,
      });

      // 洗牌防原序驗證
      const rng = createSeededRng(lesson.order * 131);
      for (let round = 0; round < 20; round++) {
        const shuffledStmts = shuffleFeynmanOptions(lesson.statements, rng);
        expect(shuffledStmts.map((s) => s.id)).not.toEqual(lesson.statements.map((s) => s.id));
        const shuffledReasons = shuffleFeynmanOptions(lesson.reasons, rng);
        expect(shuffledReasons.map((r) => r.id)).not.toEqual(lesson.reasons.map((r) => r.id));
      }
    }
  });

  it('Step 3 親子口說任務卡：皆含「30 秒」、具明確檢核點與至少 3 個短關鍵詞', () => {
    for (const lesson of G4S2_MATH_SCIENCE_FEYNMAN_LESSONS) {
      expect(lesson.speakingMission, `${lesson.id} 缺少 30 秒`).toContain('30 秒');
      expect(lesson.parentCheckPoint.trim().length).toBeGreaterThan(10);
      expect(lesson.parentCheckKeywords.length).toBeGreaterThanOrEqual(3);
      expect(new Set(lesson.parentCheckKeywords).size).toBe(lesson.parentCheckKeywords.length);
      for (const kw of lesson.parentCheckKeywords) {
        expect(kw.trim().length).toBeGreaterThanOrEqual(2);
        expect(kw.trim().length).toBeLessThanOrEqual(12);
      }
    }
  });

  it('數理自然零語音隔離：零 audioPhrase、零 englishChips，且資料檔靜態掃描零語音 API 呼叫', () => {
    for (const lesson of G4S2_MATH_SCIENCE_FEYNMAN_LESSONS) {
      expect(lesson.englishChips).toBeUndefined();
      for (const stmt of lesson.statements) {
        expect(stmt.audioPhrase).toBeUndefined();
      }
      for (const reason of lesson.reasons) {
        expect(reason.audioPhrase).toBeUndefined();
      }
    }

    const dataFilePath = path.resolve(__dirname, 'g4s2MathScienceFeynman.ts');
    const sourceText = fs.readFileSync(dataFilePath, 'utf-8');
    expect(sourceText).not.toMatch(FORBIDDEN_TTS_API_RE);
    expect(sourceText).not.toMatch(/\baudioPhrase\s*:/);
    expect(sourceText).not.toMatch(/\benglishChips\s*:/);
  });

  it('合規與素養守門：零紅叉、零斜線分數／日期、零商業商標原名、零超綱公式詞彙', () => {
    const allStrings = collectStrings(G4S2_MATH_SCIENCE_FEYNMAN_LESSONS);
    expect(allStrings.length).toBeGreaterThan(100);

    for (const str of allStrings) {
      expect(str, `發現紅叉符號：${str}`).not.toMatch(RED_CROSS_RE);
      expect(str, `發現斜線分數或日期：${str}`).not.toMatch(ASCII_SLASH_NUM_RE);
      expect(str, `發現商業商標原名：${str}`).not.toMatch(FORBIDDEN_TRADEMARK_RE);
      expect(str, `發現超綱公式或國中詞彙：${str}`).not.toMatch(FORBIDDEN_OUT_OF_SCOPE_RE);
    }

    // 同步確認資料檔原始碼層級亦無紅叉或非註解行斜線分數
    const dataFilePath = path.resolve(__dirname, 'g4s2MathScienceFeynman.ts');
    const sourceText = fs.readFileSync(dataFilePath, 'utf-8');
    expect(sourceText).not.toMatch(RED_CROSS_RE);
    const nonCommentLines = sourceText
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .filter((line) => !line.trim().startsWith('*') && line.trim().length > 0);
    for (const line of nonCommentLines) {
      expect(line, `資料檔非註解行出現斜線數字：${line}`).not.toMatch(ASCII_SLASH_NUM_RE);
    }
  });
});
