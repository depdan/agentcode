import { PROVIDERS, type ProviderId } from '@/config/providers';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LLMChatParams {
  provider: ProviderId;
  apiKey?: string;
  model?: string;
  systemPrompt: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

export type LLMChatResult =
  | { ok: true; content: string; model: string; usage?: unknown }
  | { ok: false; error: string };

export function resolveApiKey(provider: ProviderId, clientKey?: string): string {
  if (clientKey && clientKey.trim()) return clientKey.trim();
  if (provider === 'github') return (process.env.GITHUB_TOKEN || '').trim();
  if (provider === 'gemini') return (process.env.GEMINI_API_KEY || '').trim();
  if (provider === 'groq') return (process.env.GROQ_API_KEY || '').trim();
  return '';
}

export async function callLLM(params: LLMChatParams): Promise<LLMChatResult> {
  const provider = PROVIDERS[params.provider];
  if (!provider) {
    return { ok: false, error: `Provider tidak dikenal: ${params.provider}` };
  }

  const apiKey = resolveApiKey(params.provider, params.apiKey);
  if (!apiKey) {
    return {
      ok: false,
      error: 'API Key belum diisi (di Settings atau .env.local). Kamu juga bisa aktifkan Mode Demo untuk langsung coba.',
    };
  }

  const model = params.model?.trim() || provider.defaultModel;
  const temperature = params.temperature ?? 0.4;
  const maxTokens = params.maxTokens ?? 4096;
  const jsonMode = params.jsonMode ?? false;

  try {
    if (provider.type === 'gemini') {
      return await callGemini(provider.endpoint, apiKey, model, params.systemPrompt, params.messages, temperature, maxTokens, jsonMode);
    }
    return await callOpenAICompatible(provider.endpoint, apiKey, model, params.systemPrompt, params.messages, temperature, maxTokens, jsonMode);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghubungi LLM provider.';
    return { ok: false, error: message };
  }
}

async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatMessage[],
  temperature: number,
  maxTokens: number,
  jsonMode: boolean
): Promise<LLMChatResult> {
  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    temperature,
    max_tokens: maxTokens,
  };
  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error?.message || data?.message || `HTTP ${res.status}` };
  }

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    return { ok: false, error: 'Respons kosong dari provider.' };
  }

  return { ok: true, content, model, usage: data?.usage };
}

async function callGemini(
  endpointTemplate: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatMessage[],
  temperature: number,
  maxTokens: number,
  jsonMode: boolean
): Promise<LLMChatResult> {
  const url = `${endpointTemplate.replace('{model}', encodeURIComponent(model))}?key=${encodeURIComponent(apiKey)}`;

  const generationConfig: Record<string, unknown> = {
    temperature,
    maxOutputTokens: maxTokens,
  };
  if (jsonMode) {
    generationConfig.responseMimeType = 'application/json';
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error?.message || `HTTP ${res.status}` };
  }

  const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof content !== 'string') {
    return { ok: false, error: 'Respons kosong dari Gemini.' };
  }

  return { ok: true, content, model, usage: data?.usageMetadata };
}
