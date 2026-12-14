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
      return NextResponse.json({ ok: true, agent: 'analyst', mode, model: 'demo-mode', spec, content: JSON.stringify(spec) });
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
            'Berdasarkan seluruh percakapan di atas, buat dokumen spesifikasi lengkap (PRD, BPMN, ERD, Sequence, Use Case, DFD, Risks, Sprint Plan, dan UI/UX Handoff) dalam format JSON sesuai skema.',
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
    temperature: isSpec ? 0.25 : 0.45,
    maxTokens: isSpec ? 7000 : 2048,
    jsonMode: isSpec,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  if (isSpec) {
    const clean = result.content
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    try {
      const spec = JSON.parse(clean) as AnalystSpec;
      return NextResponse.json({
        ok: true,
        agent: 'analyst',
        mode,
        model: result.model,
        spec,
        content: result.content,
        usage: result.usage,
      });
    } catch {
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
