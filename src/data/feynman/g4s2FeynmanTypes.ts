import type {
  FeynmanEnglishChip,
  FeynmanLessonSpec,
  FeynmanReasonOption,
  FeynmanStatementOption,
  FeynmanSubject,
  FeynmanTheme,
} from '../../components/feynman/feynmanEngine';

/**
 * 四下期中（g4s2）《星狐費曼小老師》五科 22 堂課強型別介面契約（純型別，零執行期相依、零語音呼叫）
 *
 * - 100% 對齊既有 g4s1 的 FeynmanLessonSpec Schema
 * - Phase 1 兩路子代理（數理自然 10 堂、語文社會 12 堂）皆引用本檔，確保零衝突並於 Phase 2 無縫匯流
 */

export type G4s2MathFeynmanLessonId =
  | 'feyn_g4s2_math_u1_mul'
  | 'feyn_g4s2_math_u1_div'
  | 'feyn_g4s2_math_u2_quad'
  | 'feyn_g4s2_math_u3_round'
  | 'feyn_g4s2_math_u4_pattern'
  | 'feyn_g4s2_math_u5_decimal';

export type G4s2ScienceFeynmanLessonId =
  | 'feyn_g4s2_science_u1_force'
  | 'feyn_g4s2_science_u1_buoyancy'
  | 'feyn_g4s2_science_u2_anatomy'
  | 'feyn_g4s2_science_u2_metamorphosis';

export type G4s2MathScienceFeynmanLessonId =
  | G4s2MathFeynmanLessonId
  | G4s2ScienceFeynmanLessonId;

export type G4s2SocialFeynmanLessonId =
  | 'feyn_g4s2_social_u1_industry'
  | 'feyn_g4s2_social_u1_upgrade'
  | 'feyn_g4s2_social_u2_population';

export type G4s2EnglishFeynmanLessonId =
  | 'feyn_g4s2_english_u1_where'
  | 'feyn_g4s2_english_u2_ving'
  | 'feyn_g4s2_english_phonics';

export type G4s2MandarinFeynmanLessonId =
  | 'feyn_g4s2_mandarin_l1'
  | 'feyn_g4s2_mandarin_l2'
  | 'feyn_g4s2_mandarin_l3'
  | 'feyn_g4s2_mandarin_l4'
  | 'feyn_g4s2_mandarin_l5'
  | 'feyn_g4s2_mandarin_l6';

export type G4s2LangSocialFeynmanLessonId =
  | G4s2SocialFeynmanLessonId
  | G4s2EnglishFeynmanLessonId
  | G4s2MandarinFeynmanLessonId;

export type G4s2FeynmanLessonId =
  | G4s2MathScienceFeynmanLessonId
  | G4s2LangSocialFeynmanLessonId;

export interface G4s2FeynmanEnglishChip extends FeynmanEnglishChip {
  /** 選配指定語速（例如 Phonics 0.65 慢速示範）；未指定時沿用頂部標準 0.90 ∕ 慢速 0.65 切換鍵 */
  rate?: number;
}

export type G4s2FeynmanLessonSpec<TId extends G4s2FeynmanLessonId = G4s2FeynmanLessonId> = Omit<
  FeynmanLessonSpec,
  'id' | 'semesterId' | 'englishChips'
> & {
  id: TId;
  semesterId: 'g4s2';
  englishChips?: readonly G4s2FeynmanEnglishChip[];
};

export type {
  FeynmanEnglishChip,
  FeynmanLessonSpec,
  FeynmanReasonOption,
  FeynmanStatementOption,
  FeynmanSubject,
  FeynmanTheme,
};
