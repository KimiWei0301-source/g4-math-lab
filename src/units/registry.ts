import type { ComponentType } from 'react';
import { DEFAULT_SEMESTER_ID, type SemesterId } from '../core/semesterPacks';
import type { SubjectId, UnitManifest } from '../types/unit';
import { englishUnit03Manifest } from './english-4a-unit03';
import { EnglishUnit03Hub } from './english-4a-unit03/EnglishUnit03Hub';
import { Stage1MagicEWorkshop } from './english-4a-unit03/stages/Stage1MagicEWorkshop';
import { Stage2LostFoundSorter } from './english-4a-unit03/stages/Stage2LostFoundSorter';
import { Stage3DistanceRadar } from './english-4a-unit03/stages/Stage3DistanceRadar';
import { Stage4HonestDialogue } from './english-4a-unit03/stages/Stage4HonestDialogue';
import { Stage5DetectiveLogicLab } from './english-4a-unit03/stages/Stage5DetectiveLogicLab';
import { englishUnit04Manifest } from './english-4a-unit04';
import { EnglishUnit04Hub } from './english-4a-unit04/EnglishUnit04Hub';
import { Stage1MagicOWorkshop } from './english-4a-unit04/stages/Stage1MagicOWorkshop';
import { Stage2ClassroomPrepositions } from './english-4a-unit04/stages/Stage2ClassroomPrepositions';
import { Stage3WhereTreasureRadar } from './english-4a-unit04/stages/Stage3WhereTreasureRadar';
import { Stage4EarthquakeCommander } from './english-4a-unit04/stages/Stage4EarthquakeCommander';
import { Stage5SafetyLogicLab } from './english-4a-unit04/stages/Stage5SafetyLogicLab';
import { g4s2MathU1Manifest } from './g4s2/mathU1MultiDigitMulDiv';
import { MATH_U1_STAGE_COMPONENTS, MathU1Hub } from './g4s2/MathU1Game';
import { g4s2MathU2Manifest } from './g4s2/mathU2Quadrilaterals';
import { MATH_U2_STAGE_COMPONENTS, MathU2Hub } from './g4s2/MathU2Game';
import { g4s2MathU3Manifest } from './g4s2/mathU3Rounding';
import { MATH_U3_STAGE_COMPONENTS, MathU3Hub } from './g4s2/MathU3Game';
import { g4s2MathU4Manifest } from './g4s2/mathU4Patterns';
import { MATH_U4_STAGE_COMPONENTS, MathU4Hub } from './g4s2/MathU4Game';
import { g4s2MathU5Manifest } from './g4s2/mathU5DecimalMul';
import { MATH_U5_STAGE_COMPONENTS, MathU5Hub } from './g4s2/MathU5Game';
import {
  g4s2ScienceU1Manifest,
  SCIENCE_4B_U1_STAGE_COMPONENTS,
  Science4bU1Hub,
} from './g4s2-science-u1';
import {
  g4s2ScienceU2Manifest,
  SCIENCE_4B_U2_STAGE_COMPONENTS,
  Science4bU2Hub,
} from './g4s2-science-u2';
import {
  g4s2SocialU1Manifest,
  SOCIAL_4B_U1_STAGE_COMPONENTS,
  Social4bU1Hub,
} from './g4s2-social-u1';
import {
  g4s2SocialU2Manifest,
  SOCIAL_4B_U2_STAGE_COMPONENTS,
  Social4bU2Hub,
} from './g4s2-social-u2';
import {
  ENGLISH_4B_U1_STAGE_COMPONENTS,
  English4bU1Hub,
  g4s2EnglishU1Manifest,
} from './g4s2-english-u1';
import {
  ENGLISH_4B_U2_STAGE_COMPONENTS,
  English4bU2Hub,
  g4s2EnglishU2Manifest,
} from './g4s2-english-u2';
import { mathDeepThinkingManifest } from './math-4a-deep-thinking';
import { DeepThinkingHub } from './math-4a-deep-thinking/DeepThinkingHub';
import { Stage1VariableRadar } from './math-4a-deep-thinking/stages/Stage1VariableRadar';
import { Stage2CounterexampleCourt } from './math-4a-deep-thinking/stages/Stage2CounterexampleCourt';
import { Stage3WodbQuad } from './math-4a-deep-thinking/stages/Stage3WodbQuad';
import { Stage4ProblemDirector } from './math-4a-deep-thinking/stages/Stage4ProblemDirector';
import { Stage5CrossUnitFinale } from './math-4a-deep-thinking/stages/Stage5CrossUnitFinale';
import { unit06Manifest } from './math-4a-unit06';
import { Stage1SideForge } from './math-4a-unit06/stages/Stage1SideForge';
import { Stage2AngleRadar } from './math-4a-unit06/stages/Stage2AngleRadar';
import { Stage3EvolutionPegboard } from './math-4a-unit06/stages/Stage3EvolutionPegboard';
import { Stage4CongruentAltar } from './math-4a-unit06/stages/Stage4CongruentAltar';
import { Stage5MasterLogicLab } from './math-4a-unit06/stages/Stage5MasterLogicLab';
import { Unit06Hub } from './math-4a-unit06/Unit06Hub';
import { unit07Manifest } from './math-4a-unit07';
import { Stage1ChipAssembler } from './math-4a-unit07/stages/Stage1ChipAssembler';
import { Stage2TapeMeasurePit } from './math-4a-unit07/stages/Stage2TapeMeasurePit';
import { Stage3TimingCompare } from './math-4a-unit07/stages/Stage3TimingCompare';
import { Stage4VerticalSplit } from './math-4a-unit07/stages/Stage4VerticalSplit';
import { Stage5DirectorLogicLab } from './math-4a-unit07/stages/Stage5DirectorLogicLab';
import { Unit07Hub } from './math-4a-unit07/Unit07Hub';
import { unit08Manifest } from './math-4a-unit08';
import { Stage1BallBag } from './math-4a-unit08/stages/Stage1BallBag';
import { Stage2SnackCashier } from './math-4a-unit08/stages/Stage2SnackCashier';
import { Stage3ComboParens } from './math-4a-unit08/stages/Stage3ComboParens';
import { Stage4StepByStepBoard } from './math-4a-unit08/stages/Stage4StepByStepBoard';
import { Stage5CoachLogicLab } from './math-4a-unit08/stages/Stage5CoachLogicLab';
import { Unit08Hub } from './math-4a-unit08/Unit08Hub';
import { unit09Manifest } from './math-4a-unit09';
import type { StageProps } from './math-4a-unit09/stages/Stage1TankFiller';
import { Stage1TankFiller } from './math-4a-unit09/stages/Stage1TankFiller';
import { Stage2Qualifying } from './math-4a-unit09/stages/Stage2Qualifying';
import { Stage3PitStopAddSub } from './math-4a-unit09/stages/Stage3PitStopAddSub';
import { Stage4SprintMult } from './math-4a-unit09/stages/Stage4SprintMult';
import { Stage5LogicChallenge } from './math-4a-unit09/stages/Stage5LogicChallenge';
import { Unit09Hub } from './math-4a-unit09/Unit09Hub';
import { unit10Manifest } from './math-4a-unit10';
import { Stage1ScoutReader } from './math-4a-unit10/stages/Stage1ScoutReader';
import { Stage2BarDrawer } from './math-4a-unit10/stages/Stage2BarDrawer';
import { Stage3PitchLineChart } from './math-4a-unit10/stages/Stage3PitchLineChart';
import { Stage4GroupedRivalry } from './math-4a-unit10/stages/Stage4GroupedRivalry';
import { Stage5GmLogicLab } from './math-4a-unit10/stages/Stage5GmLogicLab';
import { Unit10Hub } from './math-4a-unit10/Unit10Hub';
import { scienceUnit03Manifest } from './science-4a-unit03';
import { ScienceUnit03Hub } from './science-4a-unit03/ScienceUnit03Hub';
import { Stage1ShadowLab } from './science-4a-unit03/stages/Stage1ShadowLab';
import { Stage2MirrorTemple } from './science-4a-unit03/stages/Stage2MirrorTemple';
import { Stage3SolarRacer } from './science-4a-unit03/stages/Stage3SolarRacer';
import { Stage4LowCarbonTown } from './science-4a-unit03/stages/Stage4LowCarbonTown';
import { Stage5ScientistLogicLab } from './science-4a-unit03/stages/Stage5ScientistLogicLab';
import { scienceUnit04Manifest } from './science-4a-unit04';
import { ScienceUnit04Hub } from './science-4a-unit04/ScienceUnit04Hub';
import { Stage1BulbEngineer } from './science-4a-unit04/stages/Stage1BulbEngineer';
import { Stage2ConductorLab } from './science-4a-unit04/stages/Stage2ConductorLab';
import { Stage3StadiumWiring } from './science-4a-unit04/stages/Stage3StadiumWiring';
import { Stage4SafetyRecycle } from './science-4a-unit04/stages/Stage4SafetyRecycle';
import { Stage5ElectricalLogicLab } from './science-4a-unit04/stages/Stage5ElectricalLogicLab';
import { socialUnit03Manifest } from './social-4a-unit03';
import { SocialUnit03Hub } from './social-4a-unit03/SocialUnit03Hub';
import { Stage1TimeDetective } from './social-4a-unit03/stages/Stage1TimeDetective';
import { Stage2EcoRespectAdvisor } from './social-4a-unit03/stages/Stage2EcoRespectAdvisor';
import { Stage3OldStreetAnatomy } from './social-4a-unit03/stages/Stage3OldStreetAnatomy';
import { Stage4TimeArchive } from './social-4a-unit03/stages/Stage4TimeArchive';
import { Stage5CultureDirectorLab } from './social-4a-unit03/stages/Stage5CultureDirectorLab';
import { socialUnit04Manifest } from './social-4a-unit04';
import { SocialUnit04Hub } from './social-4a-unit04/SocialUnit04Hub';
import { Stage1ClockCompare } from './social-4a-unit04/stages/Stage1ClockCompare';
import { Stage2FestivalCausality } from './social-4a-unit04/stages/Stage2FestivalCausality';
import { Stage3CalendarPuzzle } from './social-4a-unit04/stages/Stage3CalendarPuzzle';
import { Stage4ExhibitionTable } from './social-4a-unit04/stages/Stage4ExhibitionTable';
import { Stage5CuratorLogicLab } from './social-4a-unit04/stages/Stage5CuratorLogicLab';
import { mandarinL07Manifest } from './mandarin-4a-l07';
import { MandarinL07Hub } from './mandarin-4a-l07/MandarinL07Hub';
import { Stage1WordDetective } from './mandarin-4a-l07/stages/Stage1WordDetective';
import { Stage2IdiomSeasoning } from './mandarin-4a-l07/stages/Stage2IdiomSeasoning';
import { Stage3EmotionCurve } from './mandarin-4a-l07/stages/Stage3EmotionCurve';
import { Stage4NoticeEditor } from './mandarin-4a-l07/stages/Stage4NoticeEditor';
import { Stage5StoryLogicLab } from './mandarin-4a-l07/stages/Stage5StoryLogicLab';
import { mandarinL08Manifest } from './mandarin-4a-l08';
import { MandarinL08Hub } from './mandarin-4a-l08/MandarinL08Hub';
import { Stage1WordDetective as MandarinL08Stage1WordDetective } from './mandarin-4a-l08/stages/Stage1WordDetective';
import { Stage2SynonymSwap } from './mandarin-4a-l08/stages/Stage2SynonymSwap';
import { Stage3ActionExpansion } from './mandarin-4a-l08/stages/Stage3ActionExpansion';
import { Stage4FlashbackTimeline } from './mandarin-4a-l08/stages/Stage4FlashbackTimeline';
import { Stage5HeroLogicLab } from './mandarin-4a-l08/stages/Stage5HeroLogicLab';
import { mandarinL09Manifest } from './mandarin-4a-l09';
import { MandarinL09Hub } from './mandarin-4a-l09/MandarinL09Hub';
import { Stage1WordDetective as MandarinL09Stage1WordDetective } from './mandarin-4a-l09/stages/Stage1WordDetective';
import { Stage2ToneAndIdioms } from './mandarin-4a-l09/stages/Stage2ToneAndIdioms';
import { Stage3ScriptDirector } from './mandarin-4a-l09/stages/Stage3ScriptDirector';
import { Stage4CharacterAndActs } from './mandarin-4a-l09/stages/Stage4CharacterAndActs';
import { Stage5PalaceLogicLab } from './mandarin-4a-l09/stages/Stage5PalaceLogicLab';
import { mandarin4bL01Manifest } from './mandarin-4b-l01';
import { Mandarin4bL01Hub } from './mandarin-4b-l01/Mandarin4bL01Hub';
import { MANDARIN_4B_L01_STAGE_COMPONENTS } from './mandarin-4b-l01/stages';
import { mandarin4bL02Manifest } from './mandarin-4b-l02';
import { Mandarin4bL02Hub } from './mandarin-4b-l02/Mandarin4bL02Hub';
import { MANDARIN_4B_L02_STAGE_COMPONENTS } from './mandarin-4b-l02/stages';
import { mandarin4bL03Manifest } from './mandarin-4b-l03';
import { Mandarin4bL03Hub } from './mandarin-4b-l03/Mandarin4bL03Hub';
import { MANDARIN_4B_L03_STAGE_COMPONENTS } from './mandarin-4b-l03/stages';
import { mandarin4bL04Manifest } from './mandarin-4b-l04';
import { Mandarin4bL04Hub } from './mandarin-4b-l04/Mandarin4bL04Hub';
import { MANDARIN_4B_L04_STAGE_COMPONENTS } from './mandarin-4b-l04/stages';
import { mandarin4bL05Manifest } from './mandarin-4b-l05';
import { Mandarin4bL05Hub } from './mandarin-4b-l05/Mandarin4bL05Hub';
import { MANDARIN_4B_L05_STAGE_COMPONENTS } from './mandarin-4b-l05/stages';
import { mandarin4bL06Manifest } from './mandarin-4b-l06';
import { Mandarin4bL06Hub } from './mandarin-4b-l06/Mandarin4bL06Hub';
import { MANDARIN_4B_L06_STAGE_COMPONENTS } from './mandarin-4b-l06/stages';
import { mandarinL10Manifest } from './mandarin-4a-l10';
import { MandarinL10Hub } from './mandarin-4a-l10/MandarinL10Hub';
import { Stage1WordDetective as MandarinL10Stage1WordDetective } from './mandarin-4a-l10/stages/Stage1WordDetective';
import { Stage2OceanVocabulary } from './mandarin-4a-l10/stages/Stage2OceanVocabulary';
import { Stage3SentenceCondenser } from './mandarin-4a-l10/stages/Stage3SentenceCondenser';
import { Stage4CoralReefLab } from './mandarin-4a-l10/stages/Stage4CoralReefLab';
import { Stage5OceanLogicLab } from './mandarin-4a-l10/stages/Stage5OceanLogicLab';
import { mandarinL11Manifest } from './mandarin-4a-l11';
import { MandarinL11Hub } from './mandarin-4a-l11/MandarinL11Hub';
import { Stage1WordDetective as MandarinL11Stage1WordDetective } from './mandarin-4a-l11/stages/Stage1WordDetective';
import { Stage2PunctuationAndPhrase } from './mandarin-4a-l11/stages/Stage2PunctuationAndPhrase';
import { Stage3TruthScanner } from './mandarin-4a-l11/stages/Stage3TruthScanner';
import { Stage4MoodShiftWave } from './mandarin-4a-l11/stages/Stage4MoodShiftWave';
import { Stage5CleanOceanLogicLab } from './mandarin-4a-l11/stages/Stage5CleanOceanLogicLab';
import { mandarinL12Manifest } from './mandarin-4a-l12';
import { MandarinL12Hub } from './mandarin-4a-l12/MandarinL12Hub';
import { Stage1WordDetective as MandarinL12Stage1WordDetective } from './mandarin-4a-l12/stages/Stage1WordDetective';
import { Stage2PolysemyAndVocab } from './mandarin-4a-l12/stages/Stage2PolysemyAndVocab';
import { Stage3PoetryImagery } from './mandarin-4a-l12/stages/Stage3PoetryImagery';
import { Stage4Unit4Synthesis } from './mandarin-4a-l12/stages/Stage4Unit4Synthesis';
import { Stage5DeepSeaLogicLab } from './mandarin-4a-l12/stages/Stage5DeepSeaLogicLab';

export interface UnitHubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export interface RegisteredUnitEntry {
  manifest: UnitManifest;
  HubComponent: ComponentType<UnitHubProps>;
  stageComponents: Record<string, ComponentType<StageProps>>;
}

/**
 * 全站五科模組化單元註冊中心（共 18 大館、90 枚榮譽徽章）：
 * - 數學（康軒四上）：第 6、7、8、9、10 五大單元 ＋ 特別館《數學深度思考館》
 * - 自然（南一四上）：第 3 單元《光和能源》、第 4 單元《電路好好玩》
 * - 社會（康軒四上）：第 3 單元《家鄉的傳統信仰與老街》、第 4 單元《家鄉的作息、節慶與節日》
 * - 英語（康軒四上）：Unit 3《Be Honest》、Unit 4《Earthquake Drill》
 * - 國語（翰林四上）：第 7 課《松鼠先生的麵包》、第 8 課《平凡的大俠》、第 9 課《王子折箭》、第 10 課《海中的熱帶雨林》、第 11 課《美食島》、第 12 課《寧靜的音樂會》
 */
export const UNIT_REGISTRY: RegisteredUnitEntry[] = [
  {
    manifest: unit06Manifest,
    HubComponent: Unit06Hub,
    stageComponents: {
      'stage-1': Stage1SideForge,
      'stage-2': Stage2AngleRadar,
      'stage-3': Stage3EvolutionPegboard,
      'stage-4': Stage4CongruentAltar,
      'stage-5': Stage5MasterLogicLab,
    },
  },
  {
    manifest: unit07Manifest,
    HubComponent: Unit07Hub,
    stageComponents: {
      'stage-1': Stage1ChipAssembler,
      'stage-2': Stage2TapeMeasurePit,
      'stage-3': Stage3TimingCompare,
      'stage-4': Stage4VerticalSplit,
      'stage-5': Stage5DirectorLogicLab,
    },
  },
  {
    manifest: unit08Manifest,
    HubComponent: Unit08Hub,
    stageComponents: {
      'stage-1': Stage1BallBag,
      'stage-2': Stage2SnackCashier,
      'stage-3': Stage3ComboParens,
      'stage-4': Stage4StepByStepBoard,
      'stage-5': Stage5CoachLogicLab,
    },
  },
  {
    manifest: unit09Manifest,
    HubComponent: Unit09Hub,
    stageComponents: {
      'stage-1': Stage1TankFiller,
      'stage-2': Stage2Qualifying,
      'stage-3': Stage3PitStopAddSub,
      'stage-4': Stage4SprintMult,
      'stage-5': Stage5LogicChallenge,
    },
  },
  {
    manifest: unit10Manifest,
    HubComponent: Unit10Hub,
    stageComponents: {
      'stage-1': Stage1ScoutReader,
      'stage-2': Stage2BarDrawer,
      'stage-3': Stage3PitchLineChart,
      'stage-4': Stage4GroupedRivalry,
      'stage-5': Stage5GmLogicLab,
    },
  },
  {
    manifest: mathDeepThinkingManifest,
    HubComponent: DeepThinkingHub,
    stageComponents: {
      'stage-1': Stage1VariableRadar,
      'stage-2': Stage2CounterexampleCourt,
      'stage-3': Stage3WodbQuad,
      'stage-4': Stage4ProblemDirector,
      'stage-5': Stage5CrossUnitFinale,
    },
  },
  {
    manifest: scienceUnit03Manifest,
    HubComponent: ScienceUnit03Hub,
    stageComponents: {
      'stage-1': Stage1ShadowLab,
      'stage-2': Stage2MirrorTemple,
      'stage-3': Stage3SolarRacer,
      'stage-4': Stage4LowCarbonTown,
      'stage-5': Stage5ScientistLogicLab,
    },
  },
  {
    manifest: scienceUnit04Manifest,
    HubComponent: ScienceUnit04Hub,
    stageComponents: {
      'stage-1': Stage1BulbEngineer,
      'stage-2': Stage2ConductorLab,
      'stage-3': Stage3StadiumWiring,
      'stage-4': Stage4SafetyRecycle,
      'stage-5': Stage5ElectricalLogicLab,
    },
  },
  {
    manifest: socialUnit03Manifest,
    HubComponent: SocialUnit03Hub,
    stageComponents: {
      'stage-1': Stage1TimeDetective,
      'stage-2': Stage2EcoRespectAdvisor,
      'stage-3': Stage3OldStreetAnatomy,
      'stage-4': Stage4TimeArchive,
      'stage-5': Stage5CultureDirectorLab,
    },
  },
  {
    manifest: socialUnit04Manifest,
    HubComponent: SocialUnit04Hub,
    stageComponents: {
      'stage-1': Stage1ClockCompare,
      'stage-2': Stage2FestivalCausality,
      'stage-3': Stage3CalendarPuzzle,
      'stage-4': Stage4ExhibitionTable,
      'stage-5': Stage5CuratorLogicLab,
    },
  },
  {
    manifest: englishUnit03Manifest,
    HubComponent: EnglishUnit03Hub,
    stageComponents: {
      'stage-1': Stage1MagicEWorkshop,
      'stage-2': Stage2LostFoundSorter,
      'stage-3': Stage3DistanceRadar,
      'stage-4': Stage4HonestDialogue,
      'stage-5': Stage5DetectiveLogicLab,
    },
  },
  {
    manifest: englishUnit04Manifest,
    HubComponent: EnglishUnit04Hub,
    stageComponents: {
      'stage-1': Stage1MagicOWorkshop,
      'stage-2': Stage2ClassroomPrepositions,
      'stage-3': Stage3WhereTreasureRadar,
      'stage-4': Stage4EarthquakeCommander,
      'stage-5': Stage5SafetyLogicLab,
    },
  },
  {
    manifest: mandarinL07Manifest,
    HubComponent: MandarinL07Hub,
    stageComponents: {
      'stage-1': Stage1WordDetective,
      'stage-2': Stage2IdiomSeasoning,
      'stage-3': Stage3EmotionCurve,
      'stage-4': Stage4NoticeEditor,
      'stage-5': Stage5StoryLogicLab,
    },
  },
  {
    manifest: mandarinL08Manifest,
    HubComponent: MandarinL08Hub,
    stageComponents: {
      'stage-1': MandarinL08Stage1WordDetective,
      'stage-2': Stage2SynonymSwap,
      'stage-3': Stage3ActionExpansion,
      'stage-4': Stage4FlashbackTimeline,
      'stage-5': Stage5HeroLogicLab,
    },
  },
  {
    manifest: mandarinL09Manifest,
    HubComponent: MandarinL09Hub,
    stageComponents: {
      'stage-1': MandarinL09Stage1WordDetective,
      'stage-2': Stage2ToneAndIdioms,
      'stage-3': Stage3ScriptDirector,
      'stage-4': Stage4CharacterAndActs,
      'stage-5': Stage5PalaceLogicLab,
    },
  },
  {
    manifest: mandarinL10Manifest,
    HubComponent: MandarinL10Hub,
    stageComponents: {
      'stage-1': MandarinL10Stage1WordDetective,
      'stage-2': Stage2OceanVocabulary,
      'stage-3': Stage3SentenceCondenser,
      'stage-4': Stage4CoralReefLab,
      'stage-5': Stage5OceanLogicLab,
    },
  },
  {
    manifest: mandarinL11Manifest,
    HubComponent: MandarinL11Hub,
    stageComponents: {
      'stage-1': MandarinL11Stage1WordDetective,
      'stage-2': Stage2PunctuationAndPhrase,
      'stage-3': Stage3TruthScanner,
      'stage-4': Stage4MoodShiftWave,
      'stage-5': Stage5CleanOceanLogicLab,
    },
  },
  {
    manifest: mandarinL12Manifest,
    HubComponent: MandarinL12Hub,
    stageComponents: {
      'stage-1': MandarinL12Stage1WordDetective,
      'stage-2': Stage2PolysemyAndVocab,
      'stage-3': Stage3PoetryImagery,
      'stage-4': Stage4Unit4Synthesis,
      'stage-5': Stage5DeepSeaLogicLab,
    },
  },
  {
    manifest: g4s2MathU1Manifest,
    HubComponent: MathU1Hub,
    stageComponents: MATH_U1_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2MathU2Manifest,
    HubComponent: MathU2Hub,
    stageComponents: MATH_U2_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2MathU3Manifest,
    HubComponent: MathU3Hub,
    stageComponents: MATH_U3_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2MathU4Manifest,
    HubComponent: MathU4Hub,
    stageComponents: MATH_U4_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2MathU5Manifest,
    HubComponent: MathU5Hub,
    stageComponents: MATH_U5_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2ScienceU1Manifest,
    HubComponent: Science4bU1Hub,
    stageComponents: SCIENCE_4B_U1_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2ScienceU2Manifest,
    HubComponent: Science4bU2Hub,
    stageComponents: SCIENCE_4B_U2_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2SocialU1Manifest,
    HubComponent: Social4bU1Hub,
    stageComponents: SOCIAL_4B_U1_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2SocialU2Manifest,
    HubComponent: Social4bU2Hub,
    stageComponents: SOCIAL_4B_U2_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2EnglishU1Manifest,
    HubComponent: English4bU1Hub,
    stageComponents: ENGLISH_4B_U1_STAGE_COMPONENTS,
  },
  {
    manifest: g4s2EnglishU2Manifest,
    HubComponent: English4bU2Hub,
    stageComponents: ENGLISH_4B_U2_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL01Manifest,
    HubComponent: Mandarin4bL01Hub,
    stageComponents: MANDARIN_4B_L01_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL02Manifest,
    HubComponent: Mandarin4bL02Hub,
    stageComponents: MANDARIN_4B_L02_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL03Manifest,
    HubComponent: Mandarin4bL03Hub,
    stageComponents: MANDARIN_4B_L03_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL04Manifest,
    HubComponent: Mandarin4bL04Hub,
    stageComponents: MANDARIN_4B_L04_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL05Manifest,
    HubComponent: Mandarin4bL05Hub,
    stageComponents: MANDARIN_4B_L05_STAGE_COMPONENTS,
  },
  {
    manifest: mandarin4bL06Manifest,
    HubComponent: Mandarin4bL06Hub,
    stageComponents: MANDARIN_4B_L06_STAGE_COMPONENTS,
  },
];

export interface UpcomingUnitSlot {
  id: string;
  subject: SubjectId;
  subjectLabel: string;
  title: string;
}

export const UPCOMING_UNITS: UpcomingUnitSlot[] = [
  { id: 'math-4a-km', subject: 'math', subjectLabel: '數學', title: '公里與複名數' },
  { id: 'science-4b-water', subject: 'science', subjectLabel: '自然', title: '水的移動' },
  { id: 'social-4b-industry', subject: 'social', subjectLabel: '社會', title: '家鄉產業與交通' },
  { id: 'english-4b-future', subject: 'english', subjectLabel: '英語', title: '四下單元' },
  { id: 'mandarin-4b-future', subject: 'mandarin', subjectLabel: '國語', title: '四下單元' },
];

export function getRegisteredUnit(unitId: string): RegisteredUnitEntry | undefined {
  return UNIT_REGISTRY.find((entry) => entry.manifest.id === unitId);
}

export function getRegisteredUnitsBySemester(semesterId: SemesterId): RegisteredUnitEntry[] {
  return UNIT_REGISTRY.filter(
    (entry) => (entry.manifest.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
  );
}

export function getUnitsBySubject(
  subject: SubjectId,
  semesterId?: SemesterId
): RegisteredUnitEntry[] {
  return UNIT_REGISTRY.filter(
    (entry) =>
      entry.manifest.subject === subject &&
      (semesterId === undefined ||
        (entry.manifest.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId)
  );
}
