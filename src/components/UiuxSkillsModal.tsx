'use client';

import { useState } from 'react';
import {
  X,
  Sparkles,
  Github,
  Download,
  Loader2,
  Plus,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  BUILTIN_UIUX_SKILLS,
  DEFAULT_GITHUB_UIUX_REPO,
  type UiuxSkill,
} from '@/brains/uiuxSkills';

interface UiuxSkillsModalProps {
  open: boolean;
  skills: UiuxSkill[];
  githubToken?: string;
  onChange: (next: UiuxSkill[]) => void;
  onClose: () => void;
}

export default function UiuxSkillsModal({
  open,
  skills,
  githubToken,
  onChange,
  onClose,
}: UiuxSkillsModalProps) {
  const [repoUrl, setRepoUrl] = useState(DEFAULT_GITHUB_UIUX_REPO);
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Manual skill form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Custom');
  const [newDesc, setNewDesc] = useState('');
  const [newInstructions, setNewInstructions] = useState('');

  if (!open) return null;

  const activeCount = skills.filter((s) => s.enabled).length;

  const handleImportGithub = async () => {
    if (!repoUrl.trim() || importing) return;
    setImporting(true);
    setImportStatus(null);

    try {
      const res = await fetch('/api/skills/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoUrl: repoUrl.trim(),
          token: githubToken?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setImportStatus({
          type: 'error',
          message: data.error || 'Gagal menarik skill dari GitHub.',
        });
      } else {
        const incoming = (data.skills || []) as UiuxSkill[];
        // Merge by id (replace existing GitHub skill with same id, prepend new ones)
        const incomingIds = new Set(incoming.map((s) => s.id));
        const kept = skills.filter((s) => !incomingIds.has(s.id));
        onChange([...incoming, ...kept]);
        setImportStatus({
          type: 'success',
          message: `Berhasil menarik ${incoming.length} skill dari ${data.repo} dan langsung diaktifkan di Agent UI/UX.`,
        });
        setActiveTab('list');
      }
    } catch {
      setImportStatus({
        type: 'error',
        message: 'Gagal menghubungi server untuk menarik skill GitHub.',
      });
    } finally {
      setImporting(false);
    }
  };

  const toggleSkill = (id: string) => {
    onChange(skills.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const updateInstructions = (id: string, instructions: string) => {
    onChange(skills.map((s) => (s.id === id ? { ...s, instructions } : s)));
  };

  const deleteSkill = (id: string) => {
    onChange(skills.filter((s) => s.id !== id));
  };

  const handleAddManual = () => {
    if (!newName.trim() || !newInstructions.trim()) return;
    const created: UiuxSkill = {
      id: `custom_${Date.now()}`,
      name: newName.trim(),
      category: newCategory.trim() || 'Custom',
      badge: 'Custom',
      description: newDesc.trim() || 'Skill UI/UX tambahan buatan pengguna.',
      instructions: newInstructions.trim(),
      enabled: true,
      source: 'custom',
    };
    onChange([created, ...skills]);
    setNewName('');
    setNewCategory('Custom');
    setNewDesc('');
    setNewInstructions('');
    setActiveTab('list');
  };

  const handleResetBuiltins = () => {
    const customAndGithub = skills.filter((s) => s.source !== 'builtin');
    onChange([...customAndGithub, ...BUILTIN_UIUX_SKILLS]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-xs p-4">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-zinc-900">
              UI/UX Skills — Kelola & Tarik dari GitHub
            </h2>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
              {activeCount} / {skills.length} Aktif
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(skills.map((s) => ({ ...s, enabled: true })))}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              Aktifkan Semua
            </button>
            <button
              type="button"
              onClick={handleResetBuiltins}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              title="Kembalikan skill bawaan ke default"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Bawaan
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* GitHub Skill Importer Bar */}
        <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
              <Github className="h-3.5 w-3.5" />
              Tarik Skill UI/UX dari Repositori GitHub
            </div>
            <span className="text-[11px] text-zinc-400">Mendukung repo, folder, file .md / SKILL.md / .json</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/Randianugraha/ui-ux"
              className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleImportGithub}
              disabled={importing || !repoUrl.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 shrink-0"
            >
              {importing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menarik...
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Tarik dari GitHub
                </>
              )}
            </button>
          </div>

          {importStatus && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                importStatus.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <span className="leading-relaxed">{importStatus.message}</span>
            </div>
          )}
        </div>

        {/* Sub Tabs */}
        <div className="flex items-center gap-1 border-b border-zinc-200 px-5 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`relative px-3 py-2 text-xs font-medium transition ${
              activeTab === 'list' ? 'text-indigo-600' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Daftar Skill ({skills.length})
            {activeTab === 'list' && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-600" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`relative inline-flex items-center gap-1 px-3 py-2 text-xs font-medium transition ${
              activeTab === 'add' ? 'text-indigo-600' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Skill Manual
            {activeTab === 'add' && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-600" />}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'list' ? (
            <div className="space-y-2.5">
              {skills.map((skill) => {
                const expanded = expandedId === skill.id;
                return (
                  <div
                    key={skill.id}
                    className={`rounded-xl border transition ${
                      skill.enabled
                        ? 'border-indigo-200 bg-indigo-50/30'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 p-3.5">
                      <label className="flex flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={skill.enabled}
                          onChange={() => toggleSkill(skill.id)}
                          className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-zinc-900">{skill.name}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                skill.source === 'github'
                                  ? 'bg-zinc-900 text-white'
                                  : skill.source === 'custom'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-indigo-100 text-indigo-700'
                              }`}
                            >
                              {skill.badge}
                            </span>
                            <span className="text-[10px] text-zinc-400">{skill.category}</span>
                          </div>
                          <p className="mt-1 text-[11px] text-zinc-600 leading-relaxed">
                            {skill.description}
                          </p>
                        </div>
                      </label>

                      <div className="flex items-center gap-1 shrink-0">
                        {skill.sourceUrl && (
                          <a
                            href={skill.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                            title="Buka sumber di GitHub"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : skill.id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                          title="Lihat / edit instruksi skill"
                        >
                          {expanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {skill.source !== 'builtin' && (
                          <button
                            type="button"
                            onClick={() => deleteSkill(skill.id)}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Hapus skill"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {expanded && (
                      <div className="border-t border-zinc-200/70 px-3.5 pb-3.5 pt-2.5">
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                          Instruksi Skill (Diinjeksi ke Prompt Agent UI/UX)
                        </label>
                        <textarea
                          rows={5}
                          value={skill.instructions}
                          onChange={(e) => updateInstructions(skill.id, e.target.value)}
                          className="w-full rounded-lg border border-zinc-200 bg-white p-2.5 font-mono text-[11px] leading-relaxed text-zinc-800 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Nama Skill *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: Glassmorphism & Bento Grid"
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Contoh: Visual / Layout / Motion"
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Deskripsi Singkat</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Apa fungsi utama skill UI/UX ini?"
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Instruksi / Aturan Skill (Markdown) *
                </label>
                <textarea
                  rows={7}
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  placeholder="Tulis aturan desain, komponen, warna, atau best practice yang wajib diikuti Agent UI/UX..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 font-mono text-xs leading-relaxed text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddManual}
                disabled={!newName.trim() || !newInstructions.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Simpan Skill ke Aplikasi
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3">
          <p className="text-[11px] text-zinc-500">
            Skill aktif otomatis disuntikkan ke otak Agent UI/UX saat generate desain.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
