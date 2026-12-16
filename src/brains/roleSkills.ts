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
    roleTitle: 'Project Analyst',
    coreSkills: [
      'Requirements engineering & user story mapping',
      'Multi-agent system (MAS) workflow architecture',
      'Feasibility & task decomposition',
    ],
    essentialTools: ['Jira', 'Confluence', 'Miro', 'Lucidchart', 'Notion', 'Markdown docs'],
  },
  uiux: {
    stage: 'uiux',
    roleTitle: 'UI/UX Designer',
    coreSkills: [
      'Multi-agent conversational UX & agent persona design',
      'Interactive wireframing & prototyping',
      'Design systems for AI-assisted interfaces',
    ],
    essentialTools: ['Figma', 'FigJam', 'Adobe XD', 'Sketch', 'Tailwind CSS', 'UI libraries'],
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
