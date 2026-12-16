import { NextRequest, NextResponse } from 'next/server';
import { ANALYST_BRAIN, type AnalystMode, type AnalystSpec } from '@/brains/analyst';
import { callLLM, type ChatMessage } from '@/lib/llm';
import { runDemoInterview, runDemoSpec } from '@/lib/demoEngine';
import type { ProviderId } from '@/config/providers';

interface AnalystRequestBody {
  mode?: AnalystMode;
  provider?: ProviderId;
  model?: string;
  apiKey?: string;
  demoMode?: boolean;
  customPrompt?: string;
  messages?: ChatMessage[];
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

function sanitizeMermaid(code?: string): string {
  if (!code || typeof code !== 'string') return '';
  return code
    .trim()
    .replace(/^```(?:mermaid)?\s*/i, '')
    .replace(/\s*```$/, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(?:b|i|strong|em|span)[^>]*>/gi, '')
    .trim();
}

function buildFallbackNavigationMermaid(
  projectTitle: string,
  pages: { name: string; role: string }[]
): string {
  const safeTitle = projectTitle.replace(/"/g, '');
  const lines = [
    'flowchart TD',
    `  Root["Beranda & Login (${safeTitle})"] --> Auth{"Cek Role RBAC"}`,
  ];
  pages.forEach((p, idx) => {
    const safeName = p.name.replace(/"/g, '');
    const safeRole = p.role.replace(/"/g, '');
    lines.push(`  Auth -->|"${safeRole}"| P${idx + 1}["${safeName}"]`);
  });
  return lines.join('\n');
}

function buildFallbackActivityMermaid(userFlows: string[]): string {
  const steps = userFlows
    .flatMap((f) => f.split(/\s*(?:->|→)\s*/))
    .map((s) => s.replace(/"/g, '').trim())
    .filter(Boolean)
    .slice(0, 6);
  const lines = ['flowchart TD', '  Start(("Mulai"))'];
  if (steps.length === 0) {
    lines.push('  Start --> A1["Login Sistem"] --> A2["Input Data"] --> A3{"Valid?"} -->|Ya| A4["Simpan & Selesai"] --> End(("Selesai"))');
    lines.push('  A3 -->|Tidak| A2');
    return lines.join('\n');
  }
  let prev = 'Start';
  steps.forEach((st, idx) => {
    const id = `Act${idx + 1}`;
    lines.push(`  ${prev} --> ${id}["${st}"]`);
    prev = id;
  });
  lines.push(`  ${prev} --> End(("Selesai"))`);
  return lines.join('\n');
}

function normalizeAnalystSpec(raw: Partial<AnalystSpec>, fallbackTitle: string): AnalystSpec {
  const projectTitle = raw.project_title?.trim() || fallbackTitle || 'Sistem Web Bisnis';
  const summary =
    raw.summary?.trim() ||
    `Spesifikasi lengkap pengembangan website ${projectTitle} mencakup hak akses RBAC, fitur operasional inti, pelacakan status, dan pelaporan.`;

  const features = Array.isArray(raw.features)
    ? raw.features
        .filter((f) => f && typeof f === 'object' && f.name)
        .map((f, idx) => ({
          id: f.id || `FT-${String(idx + 1).padStart(2, '0')}`,
          module: f.module || 'Modul Inti',
          name: f.name,
          role: f.role || 'Admin & User',
          priority:
            f.priority === 'Should-Have' || f.priority === 'Nice-to-Have'
              ? f.priority
              : ('Must-Have' as const),
          description: f.description || '',
          acceptance_criteria: Array.isArray(f.acceptance_criteria) ? f.acceptance_criteria : [],
        }))
    : [];

  const pages =
    Array.isArray(raw.uiux_handoff?.pages) && raw.uiux_handoff.pages.length > 0
      ? raw.uiux_handoff.pages.map((p) => ({
          name: p.name || 'Halaman Utama',
          role: p.role || 'Semua Role',
          purpose: p.purpose || 'Menjalankan fitur utama aplikasi',
          key_components: Array.isArray(p.key_components) ? p.key_components : [],
        }))
      : features.slice(0, 5).map((f) => ({
          name: f.module === 'Modul Inti' ? f.name : `${f.module} - ${f.name}`,
          role: f.role,
          purpose: f.description || f.name,
          key_components: ['Header', 'Form / Tabel Interaktif', 'Aksi Utama'],
        }));

  const userFlows =
    Array.isArray(raw.uiux_handoff?.user_flows) && raw.uiux_handoff.user_flows.length > 0
      ? raw.uiux_handoff.user_flows
      : ['Login -> Dashboard Ringkasan -> Input Transaksi -> Validasi & Proses -> Selesai & Laporan'];

  const navMermaid =
    sanitizeMermaid(raw.diagrams?.navigation_mermaid) ||
    buildFallbackNavigationMermaid(projectTitle, pages);
  const actMermaid =
    sanitizeMermaid(raw.diagrams?.activity_mermaid) ||
    buildFallbackActivityMermaid(userFlows);
  const ucMermaid = sanitizeMermaid(raw.diagrams?.usecase_mermaid);

  return {
    project_title: projectTitle,
    summary,
    prd_markdown: raw.prd_markdown?.trim() || `## 1. Ringkasan\n${summary}`,
    features,
    diagrams: {
      bpmn_mermaid: sanitizeMermaid(raw.diagrams?.bpmn_mermaid),
      erd_mermaid: sanitizeMermaid(raw.diagrams?.erd_mermaid),
      sequence_mermaid: sanitizeMermaid(raw.diagrams?.sequence_mermaid),
      usecase_mermaid: ucMermaid,
      activity_mermaid: actMermaid,
      navigation_mermaid: navMermaid,
      dfd_mermaid: sanitizeMermaid(raw.diagrams?.dfd_mermaid),
    },
    risks: Array.isArray(raw.risks) ? raw.risks : [],
    sprint_plan: Array.isArray(raw.sprint_plan) ? raw.sprint_plan : [],
    uiux_handoff: {
      design_direction:
        raw.uiux_handoff?.design_direction ||
        'Clean Modern Light UI dengan kontras WCAG 2.1 AA, navigasi jelas, dan tata letak responsif.',
      pages,
      user_flows: userFlows,
    },
  };
}

export async function POST(req: NextRequest) {
  let body: AnalystRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const mode: AnalystMode = body.mode === 'generate_spec' ? 'generate_spec' : 'interview';
  const provider: ProviderId = body.provider ?? 'github';
  const model = body.model ?? '';
  const apiKey = body.apiKey ?? '';
  const demoMode = Boolean(body.demoMode);
  const messages = Array.isArray(body.messages) ? body.messages : [];

  if (messages.length === 0) {
    return NextResponse.json({ ok: false, error: 'Messages tidak boleh kosong.' }, { status: 400 });
  }

  const isSpec = mode === 'generate_spec';

  // Mode Demo (tanpa API Key)
  if (demoMode) {
    if (isSpec) {
      const spec = await runDemoSpec(messages);
      return NextResponse.json({
        ok: true,
        agent: 'analyst',
        mode,
        model: 'demo-mode',
        spec,
        content: JSON.stringify(spec),
      });
    }
    const demo = await runDemoInterview(messages);
    return NextResponse.json({
      ok: true,
      agent: 'analyst',
      mode,
      model: 'demo-mode',
      content: demo.content,
      readiness: demo.readiness,
      readyForSpec: demo.readyForSpec,
    });
  }

  const finalMessages: ChatMessage[] = isSpec
    ? [
        ...messages,
        {
          role: 'user',
          content:
            'Berdasarkan seluruh percakapan di atas, buat dokumen spesifikasi website LENGKAP (project_title, summary, features minimal 8 fitur lintas modul, prd_markdown lengkap FR-01..FR-10, 7 diagram Mermaid valid: Use Case, Activity Diagram, Struktur Navigasi, BPMN, ERD, Sequence, dan DFD, risks, sprint_plan, dan uiux_handoff dengan minimal 5 halaman lengkap serta user_flows) dalam format JSON valid sesuai skema.',
        },
      ]
    : messages;

  const systemPrompt = body.customPrompt?.trim() || ANALYST_BRAIN.prompts[mode];

  const result = await callLLM({
    provider,
    apiKey,
    model,
    systemPrompt,
    messages: finalMessages,
    temperature: isSpec ? 0.2 : 0.45,
    maxTokens: isSpec ? 8000 : 2048,
    jsonMode: isSpec,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  if (isSpec) {
    const parsed = parseJsonSafe(result.content);
    if (parsed.ok && parsed.data && typeof parsed.data === 'object') {
      const firstUserMsg = messages.find((m) => m.role === 'user')?.content?.slice(0, 50) || 'Aplikasi Web';
      const spec = normalizeAnalystSpec(parsed.data as Partial<AnalystSpec>, firstUserMsg);
      return NextResponse.json({
        ok: true,
        agent: 'analyst',
        mode,
        model: result.model,
        spec,
        content: result.content,
        usage: result.usage,
      });
    }

    return NextResponse.json({
      ok: true,
      agent: 'analyst',
      mode,
      model: result.model,
      content: result.content,
      parseWarning: 'JSON gagal diparse otomatis, raw content dikembalikan.',
      usage: result.usage,
    });
  }

  const readinessMatch = result.content.match(/\[KELENGKAPAN:\s*(\d+)%\]/i);
  return NextResponse.json({
    ok: true,
    agent: 'analyst',
    mode,
    model: result.model,
    content: result.content,
    readyForSpec: result.content.includes('[READY_FOR_SPEC]'),
    readiness: readinessMatch ? Number(readinessMatch[1]) : null,
    usage: result.usage,
  });
}
