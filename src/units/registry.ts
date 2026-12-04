import type { ComponentType } from 'react';
import type { UnitManifest } from '../types/unit';
import { unit09Manifest } from './math-4a-unit09';
import type { StageProps } from './math-4a-unit09/stages/Stage1TankFiller';
import { Stage1TankFiller } from './math-4a-unit09/stages/Stage1TankFiller';
import { Stage2Qualifying } from './math-4a-unit09/stages/Stage2Qualifying';
import { Stage3PitStopAddSub } from './math-4a-unit09/stages/Stage3PitStopAddSub';
import { Stage4SprintMult } from './math-4a-unit09/stages/Stage4SprintMult';
import { Stage5LogicChallenge } from './math-4a-unit09/stages/Stage5LogicChallenge';
import { Unit09Hub, type Unit09HubProps } from './math-4a-unit09/Unit09Hub';

export interface RegisteredUnitEntry {
  manifest: UnitManifest;
  HubComponent: ComponentType<Unit09HubProps>;
  stageComponents: Record<string, ComponentType<StageProps>>;
}

/**
 * 全站模組化單元註冊中心：
 * 後續新增單元（如三角形、小數、四則運算、統計圖、自然、社會）僅需在此新增一筆註冊即可自動掛載。
 */
export const UNIT_REGISTRY: RegisteredUnitEntry[] = [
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
