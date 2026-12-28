import type { ComponentType } from 'react';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { Stage1CharAndPolyphone } from './Stage1CharAndPolyphone';
import { Stage2VocabAndReduplication } from './Stage2VocabAndReduplication';
import { Stage3TungFlowerRhetoric } from './Stage3TungFlowerRhetoric';
import { Stage4SecretAndLeicha } from './Stage4SecretAndLeicha';
import { Stage5FamilyLogicLab } from './Stage5FamilyLogicLab';

export const MANDARIN_4B_L06_STAGE_COMPONENTS: Record<string, ComponentType<StageProps>> = {
  'stage-1': Stage1CharAndPolyphone,
  'stage-2': Stage2VocabAndReduplication,
  'stage-3': Stage3TungFlowerRhetoric,
  'stage-4': Stage4SecretAndLeicha,
  'stage-5': Stage5FamilyLogicLab,
};

export {
  Stage1CharAndPolyphone,
  Stage2VocabAndReduplication,
  Stage3TungFlowerRhetoric,
  Stage4SecretAndLeicha,
  Stage5FamilyLogicLab,
};
