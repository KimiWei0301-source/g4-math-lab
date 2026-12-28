import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1HarborWordDetective } from './Stage1HarborWordDetective';
import { Stage2TaoCultureVocab } from './Stage2TaoCultureVocab';
import { Stage3RhetoricRhythmStage } from './Stage3RhetoricRhythmStage';
import { Stage4FlyingFishSeasonMap } from './Stage4FlyingFishSeasonMap';
import { Stage5OceanSustainLogicLab } from './Stage5OceanSustainLogicLab';

export const MANDARIN_4B_L04_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1HarborWordDetective,
  'stage-2': Stage2TaoCultureVocab,
  'stage-3': Stage3RhetoricRhythmStage,
  'stage-4': Stage4FlyingFishSeasonMap,
  'stage-5': Stage5OceanSustainLogicLab,
};

export {
  Stage1HarborWordDetective,
  Stage2TaoCultureVocab,
  Stage3RhetoricRhythmStage,
  Stage4FlyingFishSeasonMap,
  Stage5OceanSustainLogicLab,
};
