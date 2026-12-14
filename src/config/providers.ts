export type ProviderId = 'github' | 'gemini' | 'groq';

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  type: 'openai_compatible' | 'gemini';
  endpoint: string;
  defaultModel: string;
  models: { id: string; label: string }[];
}

export const PROVIDERS: Record<ProviderId, ProviderConfig> = {
  github: {
    id: 'github',
    name: 'GitHub Models',
    type: 'openai_compatible',
    endpoint: 'https://models.github.ai/inference/chat/completions',
    defaultModel: 'openai/gpt-4o',
    models: [
      { id: 'openai/gpt-4o', label: 'GPT-4o (Terbaik untuk Analis & Arsitektur)' },
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Cepat & Hemat Kuota)' },
      { id: 'deepseek/DeepSeek-R1', label: 'DeepSeek R1 (Deep Reasoning)' },
      { id: 'meta/Llama-3.3-70B-Instruct', label: 'Llama 3.3 70B Instruct' },
    ],
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini (AI Studio)',
    type: 'gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Cepat & Konteks Panjang)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Analisa Mendalam)' },
    ],
  },
  groq: {
    id: 'groq',
    name: 'Groq Cloud',
    type: 'openai_compatible',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B (Super Satset)' },
      { id: 'qwen-qwq-32b', label: 'Qwen QwQ 32B (Reasoning)' },
    ],
  },
};
