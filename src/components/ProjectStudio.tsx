'use client';

import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import JSZip from 'jszip';
import {
  Plus,
  Trash2,
  Settings,
  Send,
  Sparkles,
  ArrowRight,
  Check,
  Loader2,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  Brain,
  FlaskConical,
  Layers,
} from 'lucide-react';
import { BRAIN_REGISTRY, type AgentStageId } from '@/brains/registry';
import { BUILTIN_UIUX_SKILLS, type UiuxSkill } from '@/brains/uiuxSkills';
import { PROVIDERS, type ProviderId } from '@/config/providers';
import type { CustomPrompts, LLMSettings, ProjectData } from '@/types/project';
import SettingsModal from './SettingsModal';
import StudioCanvas, { type CanvasTab } from './StudioCanvas';
import AgentRobot3D from './AgentRobot3D';
import BrainEditorModal, { DEFAULT_CUSTOM_PROMPTS } from './BrainEditorModal';
import UiuxSkillsModal from './UiuxSkillsModal';

const STORAGE_PROJECTS = 'projectindong_projects_v1';
const STORAGE_SETTINGS = 'projectindong_settings_v1';
const STORAGE_PROMPTS = 'projectindong_prompts_v1';
const STORAGE_UIUX_SKILLS = 'projectindong_uiux_skills_v2';

const STAGES = Object.values(BRAIN_REGISTRY).sort((a, b) => a.stage - b.stage);

function createNewProject(index = 1): ProjectData {
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: `Project Baru #${index}`,
    createdAt: new Date().toISOString(),
    activeStage: 'analyst',
    messages: [
      {
        role: 'assistant',
        content:
          'Halo! Saya **Analis Sistem ProjectInDong**.\n\nCeritakan singkat aplikasi web apa yang mau kamu bangun (misal: *aplikasi kasir laundry*, *sistem booking klinik*, atau *dashboard manajemen tugas*). Saya akan ajukan beberapa pertanyaan tajam untuk menyusun **PRD + BPMN + ERD**.',
      },
    ],
    readiness: 0,
    readyForSpec: false,
    analystSpec: null,
    uiuxOutput: null,
    programmerOutput: null,
    qaOutput: null,
  };
}

export default function ProjectStudio() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [brainOpen, setBrainOpen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [uiuxSkills, setUiuxSkills] = useState<UiuxSkill[]>(BUILTIN_UIUX_SKILLS);
  const [envStatus, setEnvStatus] = useState<Record<ProviderId, boolean>>({
    github: false,
    gemini: false,
    groq: false,
  });
  const [settings, setSettings] = useState<LLMSettings>({
    provider: 'github',
    model: PROVIDERS.github.defaultModel,
    apiKey: '',
    demoMode: true,
  });
  const [customPrompts, setCustomPrompts] = useState<CustomPrompts>(DEFAULT_CUSTOM_PROMPTS);
  const [canvasTab, setCanvasTab] = useState<CanvasTab>('prd');
  const [input, setInput] = useState('');
  const [stageNote, setStageNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load initial state from localStorage & .env status
  useEffect(() => {
    fetch('/api/env-status')
      .then((r) => r.json())
      .then((status: Record<ProviderId, boolean>) => {
        setEnvStatus(status);
        // Jika .env.local sudah punya key, otomatis matikan demoMode jika belum diset manual
        if (status.github || status.gemini || status.groq) {
          setSettings((prev) => {
            const hasSaved = Boolean(localStorage.getItem(STORAGE_SETTINGS));
            if (hasSaved) return prev;
            const autoProv: ProviderId = status.github ? 'github' : status.gemini ? 'gemini' : 'groq';
            return {
              ...prev,
              provider: autoProv,
              model: PROVIDERS[autoProv].defaultModel,
              demoMode: false,
            };
          });
        }
      })
      .catch(() => {});

    try {
      const savedSettings = localStorage.getItem(STORAGE_SETTINGS);
      if (savedSettings) setSettings((prev) => ({ ...prev, ...JSON.parse(savedSettings) }));
    } catch {}

    try {
      const savedPrompts = localStorage.getItem(STORAGE_PROMPTS);
      if (savedPrompts) setCustomPrompts((prev) => ({ ...prev, ...JSON.parse(savedPrompts) }));
    } catch {}

    try {
      const savedSkills = localStorage.getItem(STORAGE_UIUX_SKILLS);
      if (savedSkills) {
        const parsedSkills = JSON.parse(savedSkills) as UiuxSkill[];
        if (Array.isArray(parsedSkills) && parsedSkills.length > 0) {
          setUiuxSkills(parsedSkills);
        }
      }
    } catch {}

    try {
      const savedProjects = localStorage.getItem(STORAGE_PROJECTS);
      if (savedProjects) {
        const parsed = JSON.parse(savedProjects) as ProjectData[];
        if (parsed.length > 0) {
          setProjects(parsed);
          setActiveId(parsed[0].id);
          return;
        }
      }
    } catch {}

    const initial = createNewProject(1);
    setProjects([initial]);
    setActiveId(initial.id);
  }, []);

  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem(STORAGE_PROJECTS, JSON.stringify(projects));
    }
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROMPTS, JSON.stringify(customPrompts));
  }, [customPrompts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_UIUX_SKILLS, JSON.stringify(uiuxSkills));
  }, [uiuxSkills]);

  const activeProject = projects.find((p) => p.id === activeId) || projects[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeProject?.messages.length, loading]);

  const updateProject = (updater: (p: ProjectData) => ProjectData) => {
    setProjects((prev) => prev.map((p) => (p.id === activeId ? updater(p) : p)));
  };

  const hasProviderKey = Boolean(settings.apiKey.trim() || envStatus[settings.provider]);

  const requireApiKey = () => {
    if (settings.demoMode || hasProviderKey) {
      setErrorMsg(null);
      return true;
    }
    setErrorMsg('Isi API Key di Settings / .env.local, atau aktifkan Mode Demo.');
    setSettingsOpen(true);
    return false;
  };

  const handleSendInterview = async () => {
    if (!activeProject || !input.trim() || loading) return;
    if (!requireApiKey()) return;

    const userText = input.trim();
    const nextMessages = [...activeProject.messages, { role: 'user' as const, content: userText }];
    setInput('');
    setLoading(true);

    // Auto-name project from first user prompt
    const isFirstUserMsg = !activeProject.messages.some((m) => m.role === 'user');
    updateProject((p) => ({
      ...p,
      name: isFirstUserMsg ? userText.slice(0, 34) + (userText.length > 34 ? '…' : '') : p.name,
      messages: nextMessages,
    }));

    try {
      const res = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'interview',
          provider: settings.provider,
          model: settings.model,
          apiKey: settings.apiKey,
          demoMode: settings.demoMode,
          customPrompt: customPrompts.analystInterview,
          messages: nextMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Gagal menghubungi Agent Analis.');
      } else {
        updateProject((p) => ({
          ...p,
          messages: [...nextMessages, { role: 'assistant', content: data.content }],
          readiness: typeof data.readiness === 'number' ? data.readiness : p.readiness,
          readyForSpec: Boolean(data.readyForSpec) || p.readyForSpec,
        }));
      }
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSpec = async () => {
    if (!activeProject || loading) return;
    if (!requireApiKey()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate_spec',
          provider: settings.provider,
          model: settings.model,
          apiKey: settings.apiKey,
          demoMode: settings.demoMode,
          customPrompt: customPrompts.analystSpec,
          messages: activeProject.messages,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Gagal generate PRD & BPMN.');
      } else if (data.spec) {
        updateProject((p) => ({
          ...p,
          name: data.spec.project_title || p.name,
          analystSpec: data.spec,
          readiness: 100,
          readyForSpec: true,
        }));
        setCanvasTab('prd');
        setRevealKey((k) => k + 1);
      } else {
        setErrorMsg(data.parseWarning || 'Format JSON spec tidak valid, coba ulangi.');
      }
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunStage = async (stage: 'uiux' | 'programmer' | 'qa', customInstruction?: string) => {
    if (!activeProject || loading) return;
    if (!requireApiKey()) return;

    let context = '';
    if (stage === 'uiux') {
      if (!activeProject.analystSpec) {
        setErrorMsg('Selesaikan tahap Analis (Generate PRD & BPMN) terlebih dahulu.');
        return;
      }
      context = JSON.stringify(activeProject.analystSpec);
    } else if (stage === 'programmer') {
      if (!activeProject.analystSpec) {
        setErrorMsg('Butuh PRD dari Analis terlebih dahulu.');
        return;
      }
      context = JSON.stringify({
        analyst: activeProject.analystSpec,
        uiux: activeProject.uiuxOutput
          ? {
              design_system: activeProject.uiuxOutput.design_system,
              screens: activeProject.uiuxOutput.screens,
              programmer_handoff: activeProject.uiuxOutput.programmer_handoff,
            }
          : null,
      });
    } else if (stage === 'qa') {
      if (!activeProject.programmerOutput) {
        setErrorMsg('Generate kode di tahap Programmer terlebih dahulu.');
        return;
      }
      context = JSON.stringify({
        prd: activeProject.analystSpec?.prd_markdown,
        files: activeProject.programmerOutput.files,
      });
    }

    setLoading(true);
    setErrorMsg(null);
    const instruction = customInstruction ?? stageNote.trim();

    try {
      const res = await fetch('/api/stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage,
          provider: settings.provider,
          model: settings.model,
          apiKey: settings.apiKey,
          demoMode: settings.demoMode,
          customPrompt: customPrompts[stage],
          uiuxSkills: stage === 'uiux' ? uiuxSkills : undefined,
          context,
          instruction,
        }),
      });
      const resData = await res.json();
      if (!res.ok || !resData.ok) {
        setErrorMsg(resData.error || `Gagal menjalankan stage ${stage}.`);
      } else if (resData.data) {
        updateProject((p) => ({
          ...p,
          activeStage: stage,
          ...(stage === 'uiux' ? { uiuxOutput: resData.data } : {}),
          ...(stage === 'programmer' ? { programmerOutput: resData.data } : {}),
          ...(stage === 'qa' ? { qaOutput: resData.data } : {}),
        }));
        setStageNote('');
        setCanvasTab(stage === 'uiux' ? 'uiux' : stage === 'programmer' ? 'code' : 'qa');
        setRevealKey((k) => k + 1);
      } else {
        setErrorMsg(resData.parseWarning || 'Output agent gagal diparse.');
      }
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadZip = async () => {
    if (!activeProject?.programmerOutput) return;
    const zip = new JSZip();
    for (const file of activeProject.programmerOutput.files || []) {
      zip.file(file.path, file.content);
    }
    if (activeProject.analystSpec?.prd_markdown) {
      zip.file('docs/PRD.md', activeProject.analystSpec.prd_markdown);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'projectindong'}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const switchStage = (stage: AgentStageId) => {
    updateProject((p) => ({ ...p, activeStage: stage }));
    if (stage === 'analyst') setCanvasTab('prd');
    if (stage === 'uiux') setCanvasTab('uiux');
    if (stage === 'programmer') setCanvasTab('code');
    if (stage === 'qa') setCanvasTab('qa');
  };

  const isStageDone = (id: AgentStageId) => {
    if (!activeProject) return false;
    if (id === 'analyst') return !!activeProject.analystSpec;
    if (id === 'uiux') return !!activeProject.uiuxOutput;
    if (id === 'programmer') return !!activeProject.programmerOutput;
    return !!activeProject.qaOutput;
  };

  if (!activeProject) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white text-zinc-900">
      {/* Left Sidebar: Projects */}
      {sidebarOpen && (
        <aside className="flex w-60 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50/70">
          <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4">
            <div className="flex items-center gap-2">
              <img
                src="/logo.jpg"
                alt="ProjectInDong Logo"
                className="h-7 w-7 rounded-lg object-cover shadow-2xs ring-1 ring-zinc-200"
              />
              <span className="text-sm font-bold tracking-tight">ProjectInDong</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700"
              title="Tutup sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3">
            <button
              onClick={() => {
                const np = createNewProject(projects.length + 1);
                setProjects((prev) => [np, ...prev]);
                setActiveId(np.id);
                setCanvasTab('prd');
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 shadow-2xs hover:bg-zinc-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Project Baru
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => setActiveId(p.id)}
                className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                  p.id === activeProject.id
                    ? 'bg-white font-medium text-zinc-900 shadow-2xs ring-1 ring-zinc-200'
                    : 'text-zinc-600 hover:bg-zinc-200/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FolderKanban className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  <span className="truncate">{p.name}</span>
                </div>
                {projects.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = projects.filter((x) => x.id !== p.id);
                      setProjects(next);
                      if (p.id === activeId) setActiveId(next[0].id);
                    }}
                    className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-zinc-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-200 p-3">
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-zinc-600 hover:bg-zinc-200/60"
            >
              <span className="flex items-center gap-2 font-medium">
                <Settings className="h-3.5 w-3.5" />
                {PROVIDERS[settings.provider].name.split(' ')[0]}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  settings.apiKey ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
        </aside>
      )}

      {/* Right Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Pipeline Stepper */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 gap-3">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <nav className="flex items-center gap-1 overflow-x-auto">
              {STAGES.map((st, idx) => {
                const active = activeProject.activeStage === st.id;
                const done = isStageDone(st.id);
                return (
                  <div key={st.id} className="flex items-center gap-1">
                    <button
                      onClick={() => switchStage(st.id)}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                          : 'text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                          done
                            ? 'bg-emerald-500 text-white'
                            : active
                              ? 'bg-indigo-600 text-white'
                              : 'bg-zinc-200 text-zinc-600'
                        }`}
                      >
                        {done ? <Check className="h-2.5 w-2.5" /> : st.stage}
                      </span>
                      <span>{st.name}</span>
                    </button>
                    {idx < STAGES.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-zinc-300 shrink-0" />
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setSettings((s) => ({ ...s, demoMode: !s.demoMode }))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                settings.demoMode
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                  : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
              }`}
              title="Toggle Mode Demo (tanpa API Key)"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{settings.demoMode ? 'Mode Demo: ON' : 'Mode Demo'}</span>
            </button>
            <button
              onClick={() => setSkillsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              title="Kelola & Tarik Skill UI/UX dari GitHub"
            >
              <Layers className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Skill UI/UX</span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                {uiuxSkills.filter((s) => s.enabled).length}
              </span>
            </button>
            <button
              onClick={() => setBrainOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              title="Edit Otak & Preset Prompt Agent"
            >
              <Brain className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Otak AI</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{hasProviderKey ? 'API Siap' : 'API Key'}</span>
            </button>
          </div>
        </header>

        {/* Split Studio Workspace */}
        <div className="grid flex-1 min-h-0 lg:grid-cols-[400px_1fr]">
          {/* Left Panel: Active Agent Control & Chat */}
          <section className="flex flex-col border-r border-zinc-200 bg-white min-h-0">
            <AgentRobot3D
              stage={activeProject.activeStage}
              status={loading ? 'working' : isStageDone(activeProject.activeStage) ? 'done' : 'idle'}
              revealKey={revealKey}
              compact={activeProject.activeStage === 'analyst'}
            />
            {errorMsg && (
              <div className="mx-4 mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            {activeProject.activeStage === 'analyst' ? (
              <>
                {/* Analyst Readiness Bar */}
                <div className="border-b border-zinc-100 px-4 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-800">Wawancara Analis</span>
                    <span className="font-medium text-indigo-600">{activeProject.readiness}% Siap</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${Math.min(100, activeProject.readiness)}%` }}
                    />
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeProject.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'ml-8 bg-zinc-900 text-white'
                          : 'mr-4 border border-zinc-200 bg-zinc-50 text-zinc-800 prose prose-xs prose-zinc max-w-none'
                      }`}
                    >
                      {m.role === 'user' ? (
                        m.content
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      )}
                    </div>
                  ))}
                  {loading && (
                    <div className="flex items-center gap-2 text-xs text-zinc-400 px-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Analis sedang berpikir...
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Generate Spec Action + Chat Input */}
                <div className="border-t border-zinc-200 p-3 space-y-2.5 bg-zinc-50/50">
                  <div className="flex gap-2">
                    <button
                      onClick={handleGenerateSpec}
                      disabled={loading || activeProject.messages.length < 2}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {activeProject.analystSpec ? 'Regenerate PRD & BPMN' : 'Generate PRD & BPMN'}
                    </button>
                    {activeProject.analystSpec && (
                      <button
                        onClick={() => switchStage('uiux')}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                      >
                        Lanjut UI/UX
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-end gap-2">
                    <textarea
                      rows={2}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendInterview();
                        }
                      }}
                      placeholder="Jawab pertanyaan Analis atau tulis ide aplikasi..."
                      className="flex-1 resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      onClick={handleSendInterview}
                      disabled={loading || !input.trim()}
                      className="rounded-lg bg-zinc-900 p-2.5 text-white hover:bg-zinc-800 disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Control Panel for UI/UX, Programmer, QA */
              <div className="flex flex-1 flex-col justify-between overflow-y-auto p-5 gap-4">
                <div className="space-y-4">
                  <div>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      Stage {BRAIN_REGISTRY[activeProject.activeStage].stage}
                    </span>
                    <h2 className="mt-2 text-base font-bold text-zinc-900">
                      {BRAIN_REGISTRY[activeProject.activeStage].name}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500 leading-relaxed">
                      {BRAIN_REGISTRY[activeProject.activeStage].description}
                    </p>
                  </div>

                  {activeProject.activeStage === 'uiux' && (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                          Skill UI/UX Aktif ({uiuxSkills.filter((s) => s.enabled).length}/{uiuxSkills.length})
                        </span>
                        <div className="flex items-center gap-2">
                          {uiuxSkills.some((s) => !s.enabled) && (
                            <button
                              type="button"
                              onClick={() =>
                                setUiuxSkills((prev) => prev.map((item) => ({ ...item, enabled: true })))
                              }
                              className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700"
                            >
                              Aktifkan Semua
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSkillsOpen(true)}
                            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            Tarik GitHub / Kelola →
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {uiuxSkills.map((sk) => (
                          <button
                            key={sk.id}
                            type="button"
                            onClick={() =>
                              setUiuxSkills((prev) =>
                                prev.map((item) =>
                                  item.id === sk.id ? { ...item, enabled: !item.enabled } : item
                                )
                              )
                            }
                            className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                              sk.enabled
                                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                                : 'border-zinc-200 bg-white text-zinc-400 hover:text-zinc-700'
                            }`}
                            title={sk.description}
                          >
                            {sk.enabled ? '✓ ' : '+ '}
                            {sk.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Catatan / Instruksi Revisi (Opsional)
                    </label>
                    <textarea
                      rows={5}
                      value={stageNote}
                      onChange={(e) => setStageNote(e.target.value)}
                      placeholder={
                        activeProject.activeStage === 'uiux'
                          ? 'Contoh: Pakai nuansa biru bersih, sidebar minimalis, ada kartu ringkasan di atas...'
                          : activeProject.activeStage === 'programmer'
                            ? 'Contoh: Tambahkan fitur filter tanggal, export CSV, dan dark mode toggle...'
                            : 'Contoh: Fokus cek validasi form, perhitungan harga, dan keamanan XSS...'
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={() => handleRunStage(activeProject.activeStage as 'uiux' | 'programmer' | 'qa')}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Agent sedang bekerja...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        {isStageDone(activeProject.activeStage)
                          ? `Regenerate ${BRAIN_REGISTRY[activeProject.activeStage].name}`
                          : `Jalankan ${BRAIN_REGISTRY[activeProject.activeStage].name}`}
                      </>
                    )}
                  </button>
                </div>

                {BRAIN_REGISTRY[activeProject.activeStage].nextStage && isStageDone(activeProject.activeStage) && (
                  <button
                    onClick={() => switchStage(BRAIN_REGISTRY[activeProject.activeStage].nextStage!)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                  >
                    Lanjut ke {BRAIN_REGISTRY[BRAIN_REGISTRY[activeProject.activeStage].nextStage!].name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Right Panel: Live Canvas */}
          <main className="min-h-0 overflow-hidden">
            <StudioCanvas
              project={activeProject}
              activeTab={canvasTab}
              revealKey={revealKey}
              onTabChange={setCanvasTab}
              onDownloadZip={handleDownloadZip}
              onSendBugsToProgrammer={(bugPrompt) => {
                updateProject((p) => ({ ...p, activeStage: 'programmer' }));
                setStageNote(bugPrompt);
                handleRunStage('programmer', bugPrompt);
              }}
            />
          </main>
        </div>
      </div>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        envStatus={envStatus}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <BrainEditorModal
        open={brainOpen}
        prompts={customPrompts}
        onChange={setCustomPrompts}
        onClose={() => setBrainOpen(false)}
      />

      <UiuxSkillsModal
        open={skillsOpen}
        skills={uiuxSkills}
        githubToken={settings.provider === 'github' ? settings.apiKey : undefined}
        onChange={setUiuxSkills}
        onClose={() => setSkillsOpen(false)}
      />
    </div>
  );
}
