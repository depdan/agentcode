import { NextRequest, NextResponse } from 'next/server';
import type { AnalystSpec } from '@/brains/analyst';
import {
  UIUX_BRAIN,
  type AnalystFlowMapItem,
  type FeatureCoverageItem,
  type PinterestReferenceItem,
  type UiuxOutput,
} from '@/brains/uiux';
import { buildUiuxSystemPrompt, type UiuxSkill } from '@/brains/uiuxSkills';
import { PROGRAMMER_BRAIN } from '@/brains/programmer';
import { QA_BRAIN } from '@/brains/qa';
import { callLLM } from '@/lib/llm';
import { runDemoStage } from '@/lib/demoEngine';
import { fetchPinterestReferences } from '@/lib/pinterest';
import type { ProviderId } from '@/config/providers';

interface StageRequestBody {
  stage?: 'uiux' | 'programmer' | 'qa';
  provider?: ProviderId;
  model?: string;
  apiKey?: string;
  demoMode?: boolean;
  customPrompt?: string;
  uiuxSkills?: UiuxSkill[];
  pinterestQuery?: string;
  uiStyleLabel?: string;
  context?: string;
  instruction?: string;
}

function parseJsonSafe(raw: string): { ok: true; data: unknown } | { ok: false } {
  const clean = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return { ok: true, data: JSON.parse(clean) };
  } catch {
    const start = clean.indexOf('{');
    const end = clean.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return { ok: true, data: JSON.parse(clean.slice(start, end + 1)) };
      } catch {
        return { ok: false };
      }
    }
    return { ok: false };
  }
}

function parseAnalystSpecFromContext(context?: string): AnalystSpec | null {
  if (!context) return null;
  try {
    const parsed = JSON.parse(context) as Partial<AnalystSpec>;
    if (parsed && typeof parsed === 'object' && (parsed.project_title || parsed.prd_markdown || parsed.uiux_handoff)) {
      return parsed as AnalystSpec;
    }
  } catch {
    // non-JSON context
  }
  return null;
}

function buildStructuredUiuxContext(
  spec: AnalystSpec | null,
  rawContext: string | undefined,
  pinterestRefs: PinterestReferenceItem[]
): string {
  const parts: string[] = [];

  if (spec) {
    parts.push(`## 1. KONTRAK ANALIS SISTEM (WAJIB DIIKUTI 1:1)`);
    parts.push(`- **Judul Proyek:** ${spec.project_title || 'Aplikasi Web'}`);
    if (spec.summary) parts.push(`- **Ringkasan:** ${spec.summary}`);
    if (spec.uiux_handoff?.design_direction) {
      parts.push(`- **Arah Desain Analis:** ${spec.uiux_handoff.design_direction}`);
    }

    if (spec.features?.length) {
      const featureLines = spec.features
        .map((f) => `- [${f.id} | ${f.module} | ${f.priority}] **${f.name}** (${f.role}): ${f.description}`)
        .join('\n');
      parts.push(`### Daftar Fitur Lengkap Website (${spec.features.length} Fitur — WAJIB Tercakup di Desain):\n${featureLines}`);
    }

    if (spec.uiux_handoff?.pages?.length) {
      const pageLines = spec.uiux_handoff.pages
        .map(
          (p, i) =>
            `${i + 1}. **${p.name}** (Role: ${p.role}) — Tujuan: ${p.purpose} | Komponen Wajib: ${(p.key_components || []).join(', ')}`
        )
        .join('\n');
      parts.push(`### Daftar Layar Wajib (Semua harus ada di screens[] dan tab preview_html):\n${pageLines}`);
    }

    if (spec.uiux_handoff?.user_flows?.length) {
      parts.push(
        `### User Flows Wajib (Petakan ke flow_mapping[]):\n${spec.uiux_handoff.user_flows
          .map((f, i) => `${i + 1}. ${f}`)
          .join('\n')}`
      );
    }

    if (spec.diagrams?.bpmn_mermaid) {
      parts.push(`### Diagram BPMN Analis (Alur Proses Bisnis):\n\`\`\`mermaid\n${spec.diagrams.bpmn_mermaid}\n\`\`\``);
    }

    if (spec.diagrams?.navigation_mermaid) {
      parts.push(`### Struktur Navigasi Website (WAJIB Diikuti untuk Menu/Sidebar/Tab):\n\`\`\`mermaid\n${spec.diagrams.navigation_mermaid}\n\`\`\``);
    }

    if (spec.diagrams?.activity_mermaid) {
      parts.push(`### Activity Diagram Analis:\n\`\`\`mermaid\n${spec.diagrams.activity_mermaid}\n\`\`\``);
    }

    if (spec.prd_markdown) {
      parts.push(`### Dokumen PRD Lengkap:\n${spec.prd_markdown}`);
    }
  } else if (rawContext) {
    parts.push(`## Konteks Proyek:\n${rawContext}`);
  }

  if (pinterestRefs.length > 0) {
    const pinLines = pinterestRefs
      .map(
        (ref, i) =>
          `${i + 1}. **${ref.title}**\n   - URL: ${ref.url}\n   - DNA Visual: ${ref.visual_dna}`
      )
      .join('\n');
    parts.push(
      `## 2. REFERENSI DESAIN PINTEREST (WAJIB DIADAPTASI KE DESIGN SYSTEM & PREVIEW)\n${pinLines}`
    );
  }

  return parts.join('\n\n');
}

function pickBestScreenName(
  text: string,
  screenNames: string[],
  fallbackIndex = 0
): string {
  if (screenNames.length === 0) return 'Dashboard Ringkasan';
  const lower = text.toLowerCase();
  const match = screenNames.find((name) => {
    const tokens = name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    return tokens.some((tok) => lower.includes(tok));
  });
  return match || screenNames[fallbackIndex % screenNames.length];
}

function normalizeUiuxOutput(
  uiuxData: UiuxOutput,
  spec: AnalystSpec | null,
  pinterestRefs: PinterestReferenceItem[],
  activeUiuxSkillNames: string[]
): UiuxOutput {
  // 1. Pastikan semua halaman Analis hadir di screens[]
  const existingScreens = Array.isArray(uiuxData.screens) ? [...uiuxData.screens] : [];
  if (spec?.uiux_handoff?.pages?.length) {
    for (const p of spec.uiux_handoff.pages) {
      const exists = existingScreens.some(
        (s) => s.name.toLowerCase().trim() === p.name.toLowerCase().trim()
      );
      if (!exists) {
        existingScreens.push({
          name: p.name,
          role: p.role,
          description: p.purpose,
          wireframe_notes: `Role: ${p.role} | Komponen: ${(p.key_components || []).join(' -> ')}`,
        });
      }
    }
  }
  uiuxData.screens = existingScreens;
  const screenNames = existingScreens.map((s) => s.name);

  // 2. Pastikan 100% fitur Analis terpetakan di feature_coverage[]
  const existingCoverage: FeatureCoverageItem[] = Array.isArray(uiuxData.feature_coverage)
    ? [...uiuxData.feature_coverage]
    : [];
  if (spec?.features?.length) {
    for (let i = 0; i < spec.features.length; i++) {
      const ft = spec.features[i];
      const already = existingCoverage.some(
        (c) => c.feature_id.toLowerCase() === ft.id.toLowerCase()
      );
      if (!already) {
        existingCoverage.push({
          feature_id: ft.id,
          feature_name: ft.name,
          screen_name: pickBestScreenName(`${ft.module} ${ft.name} ${ft.description}`, screenNames, i),
          status: 'Tercakup',
        });
      }
    }
  }
  uiuxData.feature_coverage = existingCoverage;

  // 3. Pastikan flow_mapping[] terisi dari user_flows Analis jika LLM belum mengisi
  if ((!uiuxData.flow_mapping || uiuxData.flow_mapping.length === 0) && spec?.uiux_handoff?.user_flows?.length) {
    const steps = spec.uiux_handoff.user_flows
      .flatMap((f) => f.split(/\s*(?:->|→)\s*/))
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    uiuxData.flow_mapping = steps.map<AnalystFlowMapItem>((step, idx) => ({
      analyst_step: step,
      screen_name: pickBestScreenName(step, screenNames, idx),
      ui_action: `Interaksi & validasi tahap "${step}"`,
    }));
  }

  // 4. Pastikan referensi Pinterest & skill aktif tercantum
  if (!uiuxData.pinterest_references || uiuxData.pinterest_references.length === 0) {
    uiuxData.pinterest_references = pinterestRefs;
  }
  if ((!uiuxData.applied_skills || uiuxData.applied_skills.length === 0) && activeUiuxSkillNames.length > 0) {
    uiuxData.applied_skills = activeUiuxSkillNames;
  }

  return uiuxData;
}

export async function POST(req: NextRequest) {
  let body: StageRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const stage = body.stage;
  if (stage !== 'uiux' && stage !== 'programmer' && stage !== 'qa') {
    return NextResponse.json({ ok: false, error: 'Stage harus uiux, programmer, atau qa.' }, { status: 400 });
  }

  const parsedAnalystSpec = stage === 'uiux' ? parseAnalystSpecFromContext(body.context) : null;
  const activeUiuxSkillNames = (body.uiuxSkills || []).filter((s) => s.enabled).map((s) => s.name);

  // Ambil referensi Pinterest otomatis untuk tahap UI/UX
  const pinterestRefs =
    stage === 'uiux'
      ? await fetchPinterestReferences({
          query: parsedAnalystSpec?.project_title || body.pinterestQuery || 'web application',
          uiStyle: body.uiStyleLabel,
          pinterestUrl: body.pinterestQuery,
        })
      : [];

  if (body.demoMode) {
    const data = await runDemoStage(stage, {
      analystSpec: parsedAnalystSpec,
      pinterestRefs,
      appliedSkills: activeUiuxSkillNames,
    });
    return NextResponse.json({ ok: true, stage, model: 'demo-mode', data });
  }

  const defaultPrompt =
    stage === 'uiux'
      ? UIUX_BRAIN.prompt
      : stage === 'programmer'
        ? PROGRAMMER_BRAIN.prompt
        : QA_BRAIN.prompt;

  const basePrompt = body.customPrompt?.trim() || defaultPrompt;
  const systemPrompt =
    stage === 'uiux' ? buildUiuxSystemPrompt(basePrompt, body.uiuxSkills) : basePrompt;

  const formattedContext =
    stage === 'uiux'
      ? buildStructuredUiuxContext(parsedAnalystSpec, body.context, pinterestRefs)
      : body.context
        ? `## Konteks Proyek:\n${body.context}`
        : '';

  const userContent = [
    formattedContext,
    body.instruction
      ? `## Instruksi Tambahan / Revisi User:\n${body.instruction}`
      : 'Kerjakan tahap ini secara lengkap dan teliti sesuai skema JSON.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await callLLM({
    provider: body.provider ?? 'github',
    apiKey: body.apiKey ?? '',
    model: body.model ?? '',
    systemPrompt,
    messages: [{ role: 'user', content: userContent }],
    temperature: stage === 'programmer' ? 0.2 : 0.25,
    maxTokens: stage === 'programmer' ? 8000 : 7000,
    jsonMode: true,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  const parsed = parseJsonSafe(result.content);
  let outputData = parsed.ok ? parsed.data : null;

  // Pastikan 100% keterlacakan Analis, referensi Pinterest & daftar skill aktif selalu tercantum di output UI/UX
  if (stage === 'uiux' && outputData && typeof outputData === 'object') {
    outputData = normalizeUiuxOutput(
      outputData as UiuxOutput,
      parsedAnalystSpec,
      pinterestRefs,
      activeUiuxSkillNames
    );
  }

  return NextResponse.json({
    ok: true,
    stage,
    model: result.model,
    data: outputData,
    raw: result.content,
    parseWarning: parsed.ok ? undefined : 'JSON gagal diparse otomatis, cek raw output.',
    usage: result.usage,
  });
}
