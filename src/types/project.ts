import type { ProviderId } from '@/config/providers';
import type { AgentStageId } from '@/brains/registry';
import type { ProjectPreferences } from '@/config/projectOptions';
import type { AnalystPresetId, AnalystSpec } from '@/brains/analyst';
import type { UiuxOutput } from '@/brains/uiux';
export type { UiuxSkill } from '@/brains/uiuxSkills';
import type { ProgrammerOutput } from '@/brains/programmer';
import type { QaOutput } from '@/brains/qa';
import type { ChatMessage } from '@/lib/llm';

export interface CustomPrompts {
  analystPreset: AnalystPresetId;
  analystInterview: string;
  analystSpec: string;
  uiux: string;
  programmer: string;
  qa: string;
}

export interface LLMSettings {
  provider: ProviderId;
  model: string;
  apiKey: string;
  demoMode: boolean;
}

export interface ProjectData {
  id: string;
  name: string;
  createdAt: string;
  activeStage: AgentStageId;
  messages: ChatMessage[];
  readiness: number;
  readyForSpec: boolean;
  analystSpec: AnalystSpec | null;
  uiuxOutput: UiuxOutput | null;
  programmerOutput: ProgrammerOutput | null;
  qaOutput: QaOutput | null;
  preferences?: ProjectPreferences;
}
