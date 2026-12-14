'use client';

import { useState } from 'react';
import { X, Brain, RotateCcw } from 'lucide-react';
import { ANALYST_BRAIN, ANALYST_PRESETS, type AnalystPresetId } from '@/brains/analyst';
import { UIUX_BRAIN } from '@/brains/uiux';
import { PROGRAMMER_BRAIN } from '@/brains/programmer';
import { QA_BRAIN } from '@/brains/qa';
import type { CustomPrompts } from '@/types/project';

export const DEFAULT_CUSTOM_PROMPTS: CustomPrompts = {
  analystPreset: 'bmad_metagpt',
  analystInterview: ANALYST_BRAIN.prompts.interview,
  analystSpec: ANALYST_BRAIN.prompts.generate_spec,
  uiux: UIUX_BRAIN.prompt,
  programmer: PROGRAMMER_BRAIN.prompt,
  qa: QA_BRAIN.prompt,
};

interface BrainEditorModalProps {
  open: boolean;
  prompts: CustomPrompts;
  onChange: (next: CustomPrompts) => void;
  onClose: () => void;
}

type PromptTab = 'analystInterview' | 'analystSpec' | 'uiux' | 'programmer' | 'qa';

export default function BrainEditorModal({ open, prompts, onChange, onClose }: BrainEditorModalProps) {
  const [tab, setTab] = useState<PromptTab>('analystInterview');

  if (!open) return null;

  const tabs: { id: PromptTab; label: string }[] = [
    { id: 'analystInterview', label: '1. Analis (Interview)' },
    { id: 'analystSpec', label: '1b. Analis (PRD & Diagram)' },
    { id: 'uiux', label: '2. UI/UX' },
    { id: 'programmer', label: '3. Programmer' },
    { id: 'qa', label: '4. QA' },
  ];

  const applyPreset = (presetId: AnalystPresetId) => {
    onChange({
      ...prompts,
      analystPreset: presetId,
      analystInterview: ANALYST_PRESETS[presetId].interviewPrompt,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-xs p-4">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-zinc-900">Brain Editor — Otak Agent ProjectInDong</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onChange(DEFAULT_CUSTOM_PROMPTS)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Default
            </button>
            <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Preset Picker for Analyst */}
        <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Preset Framework Otak Analis (Open-Source GitHub)
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(ANALYST_PRESETS) as AnalystPresetId[]).map((pid) => {
              const p = ANALYST_PRESETS[pid];
              const active = prompts.analystPreset === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => applyPreset(pid)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-200'
                      : 'border-zinc-200 bg-white hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-zinc-900">{p.name}</span>
                    <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                      {p.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 line-clamp-2">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Agent Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-zinc-200 px-5 pt-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative whitespace-nowrap px-3 py-2 text-xs font-medium transition ${
                tab === t.id ? 'text-indigo-600' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {t.label}
              {tab === t.id && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-600" />}
            </button>
          ))}
        </div>

        {/* Prompt Editor Textarea */}
        <div className="flex-1 overflow-y-auto p-5">
          <textarea
            rows={14}
            value={prompts[tab]}
            onChange={(e) => onChange({ ...prompts, [tab]: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-2 text-[11px] text-zinc-500">
            Perubahan otak/system prompt langsung disimpan di browser dan dipakai pada request berikutnya.
          </p>
        </div>

        <div className="flex justify-end border-t border-zinc-100 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Simpan Otak AI
          </button>
        </div>
      </div>
    </div>
  );
}
