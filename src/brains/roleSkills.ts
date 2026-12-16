import type { AgentStageId } from './registry';

export interface RoleSkillReference {
  stage: AgentStageId;
  roleTitle: string;
  coreSkills: string[];
  essentialTools: string[];
}

/**
 * Skill & Tool Reference: Multi-Agent Website Development
 */
export const ROLE_SKILL_REFERENCE: Record<AgentStageId, RoleSkillReference> = {
  analyst: {
    stage: 'analyst',
    roleTitle: 'Senior System & Business Analyst',
    coreSkills: [
      'Complete website feature decomposition (Auth, Dashboard, CRUD, Workflow, Reports, Settings)',
      'PRD, RBAC Matrix, Edge-Case & Acceptance Criteria engineering (IEEE-830 + BMAD)',
      'Complete system diagramming (Use Case, Activity, Struktur Navigasi, BPMN, ERD, Sequence, DFD)',
    ],
    essentialTools: ['PRD IEEE-830', 'Use Case & Activity', 'Struktur Navigasi', 'BPMN & ERD'],
  },
  uiux: {
    stage: 'uiux',
    roleTitle: 'UI/UX Designer',
    coreSkills: [
      'Analyst-to-UI traceability (1:1 PRD, BPMN & User Flow mapping)',
      'Pinterest visual reference & Design System DNA extraction',
      'Interactive wireframing, responsive layout & WCAG 2.1 AA prototyping',
    ],
    essentialTools: ['Pinterest Reference', 'Figma', 'Tailwind CSS', 'WCAG 2.1 AA'],
  },
  programmer: {
    stage: 'programmer',
    roleTitle: 'Programmer',
    coreSkills: [
      'Agentic workflow orchestration & prompt engineering',
      'API design, microservices & backend integration',
      'State management & agent communication protocols',
    ],
    essentialTools: [
      'Python (LangChain, CrewAI, AutoGen)',
      'TypeScript, Node.js, React',
      'Git, Docker, REST/GraphQL APIs',
    ],
  },
  qa: {
    stage: 'qa',
    roleTitle: 'Testing/QA',
    coreSkills: [
      'Multi-agent behavioral validation & evaluation',
      'Automated test suite design (Unit, Integration, E2E)',
      'Prompt injection, hallucination & latency testing',
    ],
    essentialTools: [
      'Jest, PyTest, Playwright',
      'Postman, k6 (Load Testing)',
      'LangSmith, Phoenix (Tracing)',
    ],
  },
};

export function buildRoleSkillDirective(stage: AgentStageId): string {
  const ref = ROLE_SKILL_REFERENCE[stage];
  return [
    `Role Reference (${ref.roleTitle}):`,
    `- Core Skills: ${ref.coreSkills.join('; ')}`,
    `- Tools/Frameworks Reference: ${ref.essentialTools.join(', ')}`,
  ].join('\n');
}
