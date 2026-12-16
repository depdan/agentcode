import { NextRequest, NextResponse } from 'next/server';
import { UIUX_BRAIN } from '@/brains/uiux';
import { buildUiuxSystemPrompt, type UiuxSkill } from '@/brains/uiuxSkills';
import { PROGRAMMER_BRAIN } from '@/brains/programmer';
import { QA_BRAIN } from '@/brains/qa';
import { callLLM } from '@/lib/llm';
import { runDemoStage } from '@/lib/demoEngine';
import type { ProviderId } from '@/config/providers';

interface StageRequestBody {
  stage?: 'uiux' | 'programmer' | 'qa';
  provider?: ProviderId;
  model?: string;
  apiKey?: string;
  demoMode?: boolean;
  customPrompt?: string;
  uiuxSkills?: UiuxSkill[];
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

  if (body.demoMode) {
    const data = await runDemoStage(stage);
    if (stage === 'uiux' && body.uiuxSkills?.length) {
      const activeNames = body.uiuxSkills.filter((s) => s.enabled).map((s) => s.name);
      return NextResponse.json({
        ok: true,
        stage,
        model: 'demo-mode',
        data: { ...data, applied_skills: activeNames },
      });
    }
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

  const userContent = [
    body.context ? `## Konteks Proyek:\n${body.context}` : '',
    body.instruction ? `## Instruksi Tambahan / Revisi User:\n${body.instruction}` : 'Kerjakan tahap ini secara lengkap dan teliti sesuai skema JSON.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await callLLM({
    provider: body.provider ?? 'github',
    apiKey: body.apiKey ?? '',
    model: body.model ?? '',
    systemPrompt,
    messages: [{ role: 'user', content: userContent }],
    temperature: stage === 'programmer' ? 0.2 : 0.3,
    maxTokens: stage === 'programmer' ? 8000 : 6000,
    jsonMode: true,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  const parsed = parseJsonSafe(result.content);
  return NextResponse.json({
    ok: true,
    stage,
    model: result.model,
    data: parsed.ok ? parsed.data : null,
    raw: result.content,
    parseWarning: parsed.ok ? undefined : 'JSON gagal diparse otomatis, cek raw output.',
    usage: result.usage,
  });
}
