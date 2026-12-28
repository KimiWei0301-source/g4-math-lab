import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1WorldWordStation } from './Stage1WorldWordStation';
import { Stage2FestivalVocabStation } from './Stage2FestivalVocabStation';
import { Stage3WorldCultureDial } from './Stage3WorldCultureDial';
import { Stage4TurningAndStructure } from './Stage4TurningAndStructure';
import { Stage5CrossCultureLogicLab } from './Stage5CrossCultureLogicLab';

export const MANDARIN_4B_L05_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1WorldWordStation,
  'stage-2': Stage2FestivalVocabStation,
  'stage-3': Stage3WorldCultureDial,
  'stage-4': Stage4TurningAndStructure,
  'stage-5': Stage5CrossCultureLogicLab,
};

export {
  Stage1WorldWordStation,
  Stage2FestivalVocabStation,
  Stage3WorldCultureDial,
  Stage4TurningAndStructure,
  Stage5CrossCultureLogicLab,
};
