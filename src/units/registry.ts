import type { ComponentType } from 'react';
import type { UnitManifest } from '../types/unit';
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
 * 全站模組化單元註冊中心（依康軒四上課本順序排列：第 6、7、8、9、10 五大單元）：
 * 後續新增跨科目單元（如四下數學、自然、社會）僅需在此新增註冊即可自動掛載。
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
];

export interface UpcomingUnitSlot {
  id: string;
  subjectLabel: string;
  title: string;
}

export const UPCOMING_UNITS: UpcomingUnitSlot[] = [
  { id: 'math-4a-km', subjectLabel: '數學擴充預留', title: '公里與複名數' },
  { id: 'science-4a', subjectLabel: '自然擴充預留', title: '光與電路實驗' },
  { id: 'social-4a', subjectLabel: '社會擴充預留', title: '家鄉地形與地圖' },
];

export function getRegisteredUnit(unitId: string): RegisteredUnitEntry | undefined {
  return UNIT_REGISTRY.find((entry) => entry.manifest.id === unitId);
}
