import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1ForestWordDetective } from './Stage1ForestWordDetective';
import { Stage2InterjectionAndEcoVocab } from './Stage2InterjectionAndEcoVocab';
import { Stage3LeopardCatPerspective } from './Stage3LeopardCatPerspective';
import { Stage4RescueReleaseLine } from './Stage4RescueReleaseLine';
import { Stage5ConservationLogicLab } from './Stage5ConservationLogicLab';

export const MANDARIN_4B_L03_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1ForestWordDetective,
  'stage-2': Stage2InterjectionAndEcoVocab,
  'stage-3': Stage3LeopardCatPerspective,
  'stage-4': Stage4RescueReleaseLine,
  'stage-5': Stage5ConservationLogicLab,
};

export {
  Stage1ForestWordDetective,
  Stage2InterjectionAndEcoVocab,
  Stage3LeopardCatPerspective,
  Stage4RescueReleaseLine,
  Stage5ConservationLogicLab,
};
