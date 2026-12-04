import type { ComponentType } from 'react';
import type { UnitManifest } from '../types/unit';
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
 * 全站模組化單元註冊中心：
 * 後續新增單元（如三角形、小數、統計圖、自然、社會）僅需在此新增一筆註冊即可自動掛載至多單元學習大廳與家長小筆記。
 */
export const UNIT_REGISTRY: RegisteredUnitEntry[] = [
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
];

export interface UpcomingUnitSlot {
  id: string;
  subjectLabel: string;
  title: string;
}

export const UPCOMING_UNITS: UpcomingUnitSlot[] = [
  { id: 'math-4a-triangles', subjectLabel: '數學擴充預留', title: '三角形與全等' },
  { id: 'math-4a-decimals', subjectLabel: '數學擴充預留', title: '二位小數' },
  { id: 'science-4a', subjectLabel: '自然擴充預留', title: '光與電路實驗' },
];

export function getRegisteredUnit(unitId: string): RegisteredUnitEntry | undefined {
  return UNIT_REGISTRY.find((entry) => entry.manifest.id === unitId);
}
