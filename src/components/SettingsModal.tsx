'use client';

import { X, KeyRound, ExternalLink } from 'lucide-react';
import { PROVIDERS, type ProviderId } from '@/config/providers';
import type { LLMSettings } from '@/types/project';

interface SettingsModalProps {
  open: boolean;
  settings: LLMSettings;
  envStatus: Record<ProviderId, boolean>;
  onChange: (next: LLMSettings) => void;
  onClose: () => void;
}

const KEY_HELP: Record<ProviderId, { label: string; url: string; hint: string }> = {
  github: {
    label: 'Buat GitHub Token (Gratis)',
    url: 'https://github.com/settings/tokens',
    hint: 'Gunakan GitHub Personal Access Token (PAT) dengan akses Models.',
  },
  gemini: {
    label: 'Ambil Gemini API Key (Gratis)',
    url: 'https://aistudio.google.com/apikey',
    hint: 'Gratis di Google AI Studio, cocok untuk konteks panjang & diagram.',
  },
  groq: {
    label: 'Ambil Groq API Key (Gratis)',
    url: 'https://console.groq.com/keys',
    hint: 'Inference super cepat (Llama 3.3 70B) dengan kuota gratis harian.',
  },
};

export default function SettingsModal({ open, settings, envStatus, onChange, onClose }: SettingsModalProps) {
  if (!open) return null;

  const activeProvider = PROVIDERS[settings.provider];
  const help = KEY_HELP[settings.provider];
  const hasEnvKey = Boolean(envStatus[settings.provider]);

  const handleProviderChange = (provider: ProviderId) => {
    onChange({
      ...settings,
      provider,
      model: PROVIDERS[provider].defaultModel,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-zinc-900">Pengaturan Otak AI (LLM)</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Demo Mode Switch */}
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-3.5 py-2.5">
            <div>
              <div className="text-xs font-semibold text-indigo-900">Mode Demo (Tanpa API Key)</div>
              <div className="text-[11px] text-indigo-700/80">Tes seluruh alur Analis → BPMN → UI/UX → Code → QA langsung.</div>
            </div>
            <input
              type="checkbox"
              checked={settings.demoMode}
              onChange={(e) => onChange({ ...settings, demoMode: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Provider AI</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PROVIDERS) as ProviderId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => handleProviderChange(pid)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    settings.provider === pid
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  {pid === 'github' ? 'GitHub Models' : pid === 'gemini' ? 'Gemini' : 'Groq'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Model</label>
            <select
              value={settings.model}
              onChange={(e) => onChange({ ...settings, model: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
            >
              {activeProvider.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-700">API Key / Token</label>
              <a
                href={help.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline"
              >
                {help.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="password"
              value={settings.apiKey}
              onChange={(e) => onChange({ ...settings, apiKey: e.target.value })}
              placeholder={
                hasEnvKey
                  ? 'Sudah aktif otomatis dari .env.local (opsional override)'
                  : settings.provider === 'github'
                    ? 'ghp_xxxxxxxxxxxx'
                    : 'Masukkan API key...'
              }
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              {hasEnvKey ? 'Token terdeteksi di .env.local — siap pakai tanpa isi di sini.' : `${help.hint} Atau isi langsung di file .env.local.`}
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-zinc-100 px-5 py-3.5">
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Simpan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
