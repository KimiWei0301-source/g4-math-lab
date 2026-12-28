import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1WordDetective } from './Stage1WordDetective';
import { Stage2PunAndVocab } from './Stage2PunAndVocab';
import { Stage3ConcretePoem } from './Stage3ConcretePoem';
import { Stage4NaturalFarmingBoard } from './Stage4NaturalFarmingBoard';
import { Stage5PaddyLogicLab } from './Stage5PaddyLogicLab';

export const MANDARIN_4B_L01_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1WordDetective,
  'stage-2': Stage2PunAndVocab,
  'stage-3': Stage3ConcretePoem,
  'stage-4': Stage4NaturalFarmingBoard,
  'stage-5': Stage5PaddyLogicLab,
};

export {
  Stage1WordDetective,
  Stage2PunAndVocab,
  Stage3ConcretePoem,
  Stage4NaturalFarmingBoard,
  Stage5PaddyLogicLab,
};
