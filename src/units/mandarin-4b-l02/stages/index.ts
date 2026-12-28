import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1WordArchitect } from './Stage1WordArchitect';
import { Stage2IdiomWorkshop } from './Stage2IdiomWorkshop';
import { Stage3BreathingHouseLab } from './Stage3BreathingHouseLab';
import { Stage4TourAndMethods } from './Stage4TourAndMethods';
import { Stage5GreenLogicLab } from './Stage5GreenLogicLab';

export const MANDARIN_4B_L02_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1WordArchitect,
  'stage-2': Stage2IdiomWorkshop,
  'stage-3': Stage3BreathingHouseLab,
  'stage-4': Stage4TourAndMethods,
  'stage-5': Stage5GreenLogicLab,
};

export {
  Stage1WordArchitect,
  Stage2IdiomWorkshop,
  Stage3BreathingHouseLab,
  Stage4TourAndMethods,
  Stage5GreenLogicLab,
};
