import { G4S2_LANG_SOCIAL_FEYNMAN_LESSONS } from './g4s2LangSocialFeynman';
import { G4S2_MATH_SCIENCE_FEYNMAN_LESSONS } from './g4s2MathScienceFeynman';
import type { G4s2FeynmanLessonSpec } from './g4s2FeynmanTypes';

/**
 * 四下期中（g4s2）《星狐費曼小老師》五科 22 堂課完整匯流清單（order 1–22）：
 * - 數學 6 堂（order 1–6）＋ 自然 4 堂（order 7–10）
 * - 社會 3 堂（order 11–13）＋ 英語 3 堂（order 14–16）＋ 國語 6 堂（order 17–22）
 */
export const G4S2_FEYNMAN_LESSONS: readonly G4s2FeynmanLessonSpec[] = [
  ...G4S2_MATH_SCIENCE_FEYNMAN_LESSONS,
  ...G4S2_LANG_SOCIAL_FEYNMAN_LESSONS,
];

export { G4S2_MATH_SCIENCE_FEYNMAN_LESSONS } from './g4s2MathScienceFeynman';
export { G4S2_LANG_SOCIAL_FEYNMAN_LESSONS } from './g4s2LangSocialFeynman';
export type {
  G4s2EnglishFeynmanLessonId,
  G4s2FeynmanEnglishChip,
  G4s2FeynmanLessonId,
  G4s2FeynmanLessonSpec,
  G4s2LangSocialFeynmanLessonId,
  G4s2MandarinFeynmanLessonId,
  G4s2MathFeynmanLessonId,
  G4s2MathScienceFeynmanLessonId,
  G4s2ScienceFeynmanLessonId,
  G4s2SocialFeynmanLessonId,
} from './g4s2FeynmanTypes';
