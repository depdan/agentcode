'use client';

import { useState } from 'react';
import { Plus, Send, Layers, Brain, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { PROVIDERS } from '@/config/providers';
import type { LLMSettings } from '@/types/project';
import MascotLogo from './MascotLogo';

interface HomeLauncherProps {
  settings: LLMSettings;
  onStartAutopilot: (prompt: string) => void;
  onStartInterview: (prompt: string) => void;
  onOpenSettings: () => void;
  onOpenBrain: () => void;
  onOpenSkills: () => void;
  onOpenStudio: () => void;
}

const QUICK_IDEAS = [
  'Kasir laundry kiloan & cetak struk',
  'Booking jadwal klinik & antrean pasien',
  'Dashboard inventaris & omzet UMKM',
  'Web portofolio interaktif + form kontak',
];

export default function HomeLauncher({
  settings,
  onStartAutopilot,
  onStartInterview,
  onOpenSettings,
  onOpenBrain,
  onOpenSkills,
  onOpenStudio,
}: HomeLauncherProps) {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'autopilot' | 'interview'>('autopilot');

  const handleSubmit = () => {
    const clean = prompt.trim();
    if (!clean) return;
    if (mode === 'autopilot') {
      onStartAutopilot(clean);
    } else {
      onStartInterview(clean);
    }
  };

  const activeProvider = PROVIDERS[settings.provider];
  const shortModel = settings.demoMode
    ? 'Mode Demo'
    : activeProvider.models.find((m) => m.id === settings.model)?.id.split('/').pop() || settings.model;

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-y-auto bg-[#f5f8fc] px-5 py-10 text-slate-900">
      {/* Subtle Apple-style soft daylight sky reflection */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.16)_0%,_rgba(245,248,252,0)_60%)]" />

      {/* Top Right Frosted Glass Controls */}
      <div className="absolute top-4 right-5 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSkills}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/90 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs backdrop-blur-xl hover:bg-white transition"
        >
          <Layers className="h-3.5 w-3.5 text-[#007AFF]" />
          <span className="hidden sm:inline">UI/UX Skills</span>
        </button>
        <button
          type="button"
          onClick={onOpenBrain}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/90 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs backdrop-blur-xl hover:bg-white transition"
        >
          <Brain className="h-3.5 w-3.5 text-slate-600" />
          <span className="hidden sm:inline">Otak AI</span>
        </button>
        <button
          type="button"
          onClick={onOpenStudio}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-slate-800 transition"
        >
          Buka Studio
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Centered Hero */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <MascotLogo size={64} className="mb-4" />

        <h1 className="font-display text-center text-2xl sm:text-4xl font-semibold tracking-tight text-slate-900">
          Sebaiknya kita mulai dari mana?
        </h1>
        <p className="mt-2.5 text-center text-sm text-slate-500 max-w-lg">
          Tulis ide aplikasimu di bawah. Tim Analis, UI/UX, Programmer, dan QA akan menyusunnya bertahap.
        </p>

        {/* iPhone Frosted Glass Command Dock */}
        <div className="mt-7 flex w-full items-center gap-2 rounded-2xl border border-white/95 bg-white/80 px-3.5 py-2.5 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-2xl ring-1 ring-slate-200/70 focus-within:ring-2 focus-within:ring-[#007AFF]/50 transition">
          <button
            type="button"
            onClick={onOpenSkills}
            aria-label="Atur Skill UI/UX"
            title="Atur Skill UI/UX"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <Plus className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Minta ProjectInDong buatkan aplikasi..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />

          <button
            type="button"
            onClick={onOpenSettings}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-slate-100/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200/70 transition"
          >
            <SlidersHorizontal className="h-3 w-3 text-[#007AFF]" />
            {shortModel}
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!prompt.trim()}
            aria-label="Kirim prompt"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF] text-white shadow-xs hover:bg-[#0066D6] disabled:opacity-35 transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

        {/* iOS Segmented Control */}
        <div className="mt-4 inline-flex rounded-xl border border-slate-200/80 bg-white/75 p-1 shadow-2xs backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMode('autopilot')}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              mode === 'autopilot'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Autopilot 4 Agent
          </button>
          <button
            type="button"
            onClick={() => setMode('interview')}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              mode === 'interview'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Wawancara Analis
          </button>
        </div>

        {/* Clean Starter Prompts */}
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {QUICK_IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setPrompt(idea)}
              className="rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs text-slate-700 shadow-2xs hover:border-[#007AFF]/40 hover:bg-white hover:text-slate-900 transition"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
