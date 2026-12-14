import { ANALYST_BRAIN } from './analyst';
import { UIUX_BRAIN } from './uiux';
import { PROGRAMMER_BRAIN } from './programmer';
import { QA_BRAIN } from './qa';

export type AgentStageId = 'analyst' | 'uiux' | 'programmer' | 'qa';

export interface BrainMeta {
  id: AgentStageId;
  name: string;
  role: string;
  stage: number;
  nextStage: AgentStageId | null;
  ready: boolean;
  description: string;
}

export const BRAIN_REGISTRY: Record<AgentStageId, BrainMeta> = {
  analyst: {
    id: ANALYST_BRAIN.id,
    name: ANALYST_BRAIN.name,
    role: ANALYST_BRAIN.role,
    stage: ANALYST_BRAIN.stage,
    nextStage: ANALYST_BRAIN.nextStage,
    ready: true,
    description: ANALYST_BRAIN.description,
  },
  uiux: {
    id: UIUX_BRAIN.id,
    name: UIUX_BRAIN.name,
    role: UIUX_BRAIN.role,
    stage: UIUX_BRAIN.stage,
    nextStage: UIUX_BRAIN.nextStage,
    ready: true,
    description: UIUX_BRAIN.description,
  },
  programmer: {
    id: PROGRAMMER_BRAIN.id,
    name: PROGRAMMER_BRAIN.name,
    role: PROGRAMMER_BRAIN.role,
    stage: PROGRAMMER_BRAIN.stage,
    nextStage: PROGRAMMER_BRAIN.nextStage,
    ready: true,
    description: PROGRAMMER_BRAIN.description,
  },
  qa: {
    id: QA_BRAIN.id,
    name: QA_BRAIN.name,
    role: QA_BRAIN.role,
    stage: QA_BRAIN.stage,
    nextStage: QA_BRAIN.nextStage,
    ready: true,
    description: QA_BRAIN.description,
  },
};
