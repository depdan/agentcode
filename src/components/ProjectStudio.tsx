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
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  Brain,
  FlaskConical,
  Layers,
  Download,
  Eye,
  FileCode,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  GitBranch,
} from 'lucide-react';
import { type AgentStageId } from '@/brains/registry';
import { buildRoleSkillDirective } from '@/brains/roleSkills';
import { BUILTIN_UIUX_SKILLS, type UiuxSkill } from '@/brains/uiuxSkills';
import { PROVIDERS, type ProviderId } from '@/config/providers';
import {
  DEFAULT_PREFERENCES,
  DEVICE_TARGETS,
  LIGHTWEIGHT_STACKS,
  UI_STYLE_OPTIONS,
  type ProjectPreferences,
} from '@/config/projectOptions';
import type { CustomPrompts, LLMSettings, ProjectData } from '@/types/project';
import SettingsModal from './SettingsModal';
import BrainEditorModal, { DEFAULT_CUSTOM_PROMPTS } from './BrainEditorModal';
import UiuxSkillsModal from './UiuxSkillsModal';
import WelcomeSplash from './WelcomeSplash';
import MascotLogo, { type MascotMood } from './MascotLogo';
import MermaidViewer from './MermaidViewer';

const STORAGE_PROJECTS = 'projectindong_projects_v1';
const STORAGE_SETTINGS = 'projectindong_settings_v1';
const STORAGE_PROMPTS = 'projectindong_prompts_v5';
const STORAGE_UIUX_SKILLS = 'projectindong_uiux_skills_v3';

const QUICK_IDEAS = [
  'Kasir laundry kiloan & cetak struk',
  'Booking jadwal klinik & antrean pasien',
  'Dashboard inventaris & omzet UMKM',
  'Web portofolio interaktif + form kontak',
];

function createNewProject(index = 1): ProjectData {
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: `Project Baru #${index}`,
    createdAt: new Date().toISOString(),
    activeStage: 'analyst',
    messages: [],
    readiness: 0,
    readyForSpec: false,
    analystSpec: null,
    uiuxOutput: null,
    programmerOutput: null,
    qaOutput: null,
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

export default function ProjectStudio() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [showSplash, setShowSplash] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [brainOpen, setBrainOpen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [uiuxSkills, setUiuxSkills] = useState<UiuxSkill[]>(BUILTIN_UIUX_SKILLS);
  const [pinterestQuery, setPinterestQuery] = useState('');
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

  // Unified prompt & inline view states
  const [promptInput, setPromptInput] = useState('');
  const [promptMode, setPromptMode] = useState<'guided' | 'autopilot' | 'interview'>('guided');
  const [workingStage, setWorkingStage] = useState<AgentStageId | null>(null);
  const [workingLabel, setWorkingLabel] = useState<string>('');
  const [justFinished, setJustFinished] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline artifact sub-tabs
  const [analystTab, setAnalystTab] = useState<'prd' | 'features' | 'usecase' | 'activity' | 'navigation' | 'bpmn' | 'erd' | 'sequence' | 'dfd' | 'plan'>('prd');
  const [codeViewMode, setCodeViewMode] = useState<'preview' | 'files'>('preview');
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);

  const feedEndRef = useRef<HTMLDivElement>(null);

  // Load saved state + .env.local status
  useEffect(() => {
    fetch('/api/env-status')
      .then((r) => r.json())
      .then((status: Record<ProviderId, boolean>) => {
        setEnvStatus(status);
        if (status.github || status.gemini || status.groq) {
          setSettings((prev) => {
            if (localStorage.getItem(STORAGE_SETTINGS)) return prev;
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
        const parsed = JSON.parse(savedSkills) as UiuxSkill[];
        if (Array.isArray(parsed) && parsed.length > 0) setUiuxSkills(parsed);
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
    if (projects.length > 0) localStorage.setItem(STORAGE_PROJECTS, JSON.stringify(projects));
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
  const loading = workingStage !== null;

  useEffect(() => {
    if (activeProject && (activeProject.messages.length > 0 || activeProject.analystSpec || loading)) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [
    activeProject?.messages.length,
    activeProject?.analystSpec,
    activeProject?.uiuxOutput,
    activeProject?.programmerOutput,
    activeProject?.qaOutput,
    loading,
  ]);

  const triggerCelebrate = () => {
    setJustFinished(true);
    setTimeout(() => setJustFinished(false), 1800);
  };

  const updateProject = (updater: (p: ProjectData) => ProjectData) => {
    setProjects((prev) => prev.map((p) => (p.id === activeId ? updater(p) : p)));
  };

  const updatePreferences = (patch: Partial<ProjectPreferences>) => {
    updateProject((p) => ({
      ...p,
      preferences: { ...(p.preferences ?? DEFAULT_PREFERENCES), ...patch },
    }));
  };

  const hasProviderKey = Boolean(settings.apiKey.trim() || envStatus[settings.provider]);

  const requireApiKey = () => {
    if (settings.demoMode || hasProviderKey) {
      setErrorMsg(null);
      return true;
    }
    setErrorMsg('Isi API Key di Settings atau aktifkan Mode Demo.');
    setSettingsOpen(true);
    return false;
  };

  // Jalankan Analis (Generate PRD + 5 Diagram)
  const runAnalystSpec = async (messagesForSpec: { role: 'user' | 'assistant'; content: string }[]) => {
    setWorkingStage('analyst');
    setWorkingLabel('Sistem Analis sedang berpikir dan menyusun PRD, BPMN, ERD, Use Case, serta DFD...');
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
        messages: messagesForSpec,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok || !data.spec) {
      throw new Error(data.error || data.parseWarning || 'Gagal menyusun analisis sistem.');
    }
    updateProject((p) => ({
      ...p,
      name: data.spec.project_title || p.name,
      analystSpec: data.spec,
      readiness: 100,
      readyForSpec: true,
      activeStage: 'uiux',
    }));
    return data.spec;
  };

  // Jalankan Stage UI/UX, Programmer, atau QA langsung di halaman yang sama
  const handleRunStage = async (
    stage: 'uiux' | 'programmer' | 'qa',
    customInstruction?: string,
    overrideSpec?: ProjectData['analystSpec'],
    overrideUiux?: ProjectData['uiuxOutput'],
    overrideProg?: ProjectData['programmerOutput']
  ) => {
    if (!activeProject) return null;
    if (!requireApiKey()) return null;

    const spec = overrideSpec ?? activeProject.analystSpec;
    const uiuxOut = overrideUiux ?? activeProject.uiuxOutput;
    const progOut = overrideProg ?? activeProject.programmerOutput;

    let context = '';
    if (stage === 'uiux') {
      if (!spec) {
        setErrorMsg('Jalankan tahap Analis terlebih dahulu.');
        return null;
      }
      context = JSON.stringify(spec);
      setWorkingLabel('UI/UX Designer sedang mencari referensi Pinterest & memetakan alur Analis ke prototype...');
    } else if (stage === 'programmer') {
      if (!spec) {
        setErrorMsg('Butuh hasil Analis terlebih dahulu.');
        return null;
      }
      context = JSON.stringify({
        analyst: spec,
        uiux: uiuxOut
          ? {
              design_system: uiuxOut.design_system,
              screens: uiuxOut.screens,
              programmer_handoff: uiuxOut.programmer_handoff,
            }
          : null,
      });
      const prefs = activeProject.preferences ?? DEFAULT_PREFERENCES;
      const stackOpt = LIGHTWEIGHT_STACKS.find((s) => s.id === prefs.stackId) ?? LIGHTWEIGHT_STACKS[0];
      setWorkingLabel(`Programmer sedang menulis kode (${stackOpt.label}) dan live preview...`);
    } else {
      if (!progOut) {
        setErrorMsg('Generate kode di tahap Programmer terlebih dahulu.');
        return null;
      }
      context = JSON.stringify({ prd: spec?.prd_markdown, files: progOut.files });
      setWorkingLabel('QA Engineer sedang memindai keamanan kode, menyusun test case, dan mengecek bug...');
    }

    const prefs: ProjectPreferences = activeProject.preferences ?? DEFAULT_PREFERENCES;
    const stackOpt = LIGHTWEIGHT_STACKS.find((s) => s.id === prefs.stackId) ?? LIGHTWEIGHT_STACKS[0];
    const styleOpt = UI_STYLE_OPTIONS.find((u) => u.id === prefs.uiStyleId) ?? UI_STYLE_OPTIONS[0];
    const deviceOpt = DEVICE_TARGETS.find((d) => d.id === prefs.deviceTarget) ?? DEVICE_TARGETS[0];

    const autoPrefNote =
      stage === 'uiux'
        ? `${buildRoleSkillDirective('uiux')}\nGaya UI/UX: ${styleOpt.label} (${styleOpt.promptHint}). Target layar: ${deviceOpt.label}.`
        : stage === 'programmer'
          ? `${buildRoleSkillDirective('programmer')}\nBahasa/Stack wajib: ${stackOpt.label}. ${stackOpt.promptHint} Gaya UI: ${styleOpt.label}.`
          : buildRoleSkillDirective('qa');

    const instruction = [autoPrefNote, customInstruction].filter(Boolean).join('\n');

    setWorkingStage(stage);
    setErrorMsg(null);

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
          pinterestQuery: stage === 'uiux' ? pinterestQuery.trim() || undefined : undefined,
          uiStyleLabel: stage === 'uiux' ? styleOpt.label : undefined,
          context,
          instruction,
        }),
      });
      const resData = await res.json();
      if (!res.ok || !resData.ok || !resData.data) {
        setErrorMsg(resData.error || resData.parseWarning || `Gagal menjalankan tahap ${stage}.`);
        return null;
      }
      updateProject((p) => ({
        ...p,
        activeStage: stage === 'uiux' ? 'programmer' : stage === 'programmer' ? 'qa' : 'qa',
        ...(stage === 'uiux' ? { uiuxOutput: resData.data } : {}),
        ...(stage === 'programmer' ? { programmerOutput: resData.data } : {}),
        ...(stage === 'qa' ? { qaOutput: resData.data } : {}),
      }));
      triggerCelebrate();
      return resData.data;
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
      return null;
    } finally {
      setWorkingStage(null);
      setWorkingLabel('');
    }
  };

  // Kirim Prompt Utama (bisa dari Home kosong maupun floating bar bawah)
  const handleSendPrompt = async (customText?: string) => {
    if (!activeProject || loading) return;
    const text = (customText ?? promptInput).trim();
    if (!text) return;
    if (!requireApiKey()) return;

    setPromptInput('');
    setErrorMsg(null);

    const isFirstPrompt = activeProject.messages.length === 0 && !activeProject.analystSpec;
    const nextMessages = [...activeProject.messages, { role: 'user' as const, content: text }];

    updateProject((p) => ({
      ...p,
      name: isFirstPrompt ? text.slice(0, 36) + (text.length > 36 ? '...' : '') : p.name,
      messages: nextMessages,
    }));

    // Jika sedang dalam mode wawancara dan belum generate spec
    if (promptMode === 'interview' && !activeProject.analystSpec) {
      setWorkingStage('analyst');
      setWorkingLabel('Sistem Analis sedang membaca kebutuhan dan menyiapkan pertanyaan...');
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
        setWorkingStage(null);
        setWorkingLabel('');
      }
      return;
    }

    // Jika sudah ada spec dan user ketik perintah tambahan di bar bawah -> arahkan ke revisi stage terakhir
    if (activeProject.analystSpec) {
      if (activeProject.programmerOutput) {
        await handleRunStage('programmer', `Revisi dari user: ${text}`);
      } else if (activeProject.uiuxOutput) {
        await handleRunStage('uiux', `Revisi dari user: ${text}`);
      } else {
        try {
          await runAnalystSpec(nextMessages);
          triggerCelebrate();
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui analisis.');
        } finally {
          setWorkingStage(null);
          setWorkingLabel('');
        }
      }
      return;
    }

    // Mode Guided (Default): Langsung jalankan Analis -> tampilkan hasil + kartu rekomendasi UI/UX tinggal klik!
    if (promptMode === 'guided') {
      try {
        await runAnalystSpec(nextMessages);
        triggerCelebrate();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal menyusun analisis sistem.');
      } finally {
        setWorkingStage(null);
        setWorkingLabel('');
      }
      return;
    }

    // Mode Autopilot 4 Agent: Langsung jalankan Analis -> UI/UX -> Programmer -> QA berurutan di halaman yang sama
    try {
      const spec = await runAnalystSpec(nextMessages);
      const uiuxOut = await handleRunStage('uiux', undefined, spec);
      if (!uiuxOut) return;
      const progOut = await handleRunStage('programmer', undefined, spec, uiuxOut);
      if (!progOut) return;
      await handleRunStage('qa', undefined, spec, uiuxOut, progOut);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Autopilot terhenti.');
      setWorkingStage(null);
      setWorkingLabel('');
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

  if (!activeProject) return null;

  const isBlankHome =
    activeProject.messages.length === 0 && !activeProject.analystSpec && !loading;

  const mascotMood: MascotMood = workingStage
    ? workingStage
    : justFinished
      ? 'done'
      : 'idle';

  const activeProvider = PROVIDERS[settings.provider];
  const shortModel = settings.demoMode
    ? 'Mode Demo'
    : activeProvider.models.find((m) => m.id === settings.model)?.id.split('/').pop() || settings.model;

  const spec = activeProject.analystSpec;
  const uiux = activeProject.uiuxOutput;
  const prog = activeProject.programmerOutput;
  const qa = activeProject.qaOutput;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f5f8fc] text-slate-900">
      {showSplash && <WelcomeSplash onFinish={() => setShowSplash(false)} />}

      {/* Left Sidebar: iPhone Light Frosted Glass */}
      {sidebarOpen && (
        <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white/75 backdrop-blur-2xl">
          <div className="flex h-14 items-center justify-between border-b border-slate-200/70 px-4">
            <div className="flex items-center gap-2">
              <MascotLogo size={30} mood={mascotMood} />
              <span className="font-display text-sm font-bold tracking-tight text-slate-900">
                ProjectInDong
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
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
                setPromptInput('');
                setErrorMsg(null);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs hover:bg-slate-50 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Project Baru
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  setActiveId(p.id);
                  setErrorMsg(null);
                }}
                className={`group flex cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                  p.id === activeProject.id
                    ? 'bg-white font-medium text-slate-900 shadow-2xs ring-1 ring-slate-200/90'
                    : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FolderKanban className="h-3.5 w-3.5 shrink-0 text-slate-400" />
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
                    className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200/70 p-3 space-y-1">
            <button
              onClick={() => setSkillsOpen(true)}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-slate-600 hover:bg-white/80"
            >
              <span className="flex items-center gap-2 font-medium">
                <Layers className="h-3.5 w-3.5 text-[#007AFF]" />
                UI/UX Skills
              </span>
              <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#007AFF]">
                {uiuxSkills.filter((s) => s.enabled).length}
              </span>
            </button>
            <button
              onClick={() => setBrainOpen(true)}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-slate-600 hover:bg-white/80"
            >
              <span className="flex items-center gap-2 font-medium">
                <Brain className="h-3.5 w-3.5 text-slate-500" />
                Otak AI
              </span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-slate-600 hover:bg-white/80"
            >
              <span className="flex items-center gap-2 font-medium">
                <Settings className="h-3.5 w-3.5" />
                {PROVIDERS[settings.provider].name.split(' ')[0]}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  hasProviderKey || settings.demoMode ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
        </aside>
      )}

      {/* Main Single-Canvas Area */}
      <div className="relative flex flex-1 flex-col min-w-0">
        {/* Subtle daylight sky wash */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.14)_0%,_rgba(245,248,252,0)_58%)]" />

        {/* Slim Floating Top Header */}
        <header className="relative z-10 flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-white/90 bg-white/80 p-2 text-slate-600 shadow-2xs backdrop-blur-xl hover:bg-white"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            {!isBlankHome && (
              <div className="flex items-center gap-2 rounded-xl border border-white/90 bg-white/75 px-3 py-1.5 text-xs shadow-2xs backdrop-blur-xl">
                <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
                  {activeProject.name}
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-[11px] text-slate-500">
                  {[spec && 'Analis', uiux && 'UI/UX', prog && 'Code', qa && 'QA']
                    .filter(Boolean)
                    .join(' · ') || 'Memulai'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSettings((s) => ({ ...s, demoMode: !s.demoMode }))}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-medium backdrop-blur-xl transition ${
                settings.demoMode
                  ? 'border-sky-200 bg-sky-50/90 text-[#007AFF]'
                  : 'border-white/90 bg-white/75 text-slate-600 hover:bg-white'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{settings.demoMode ? 'Mode Demo: ON' : 'Mode Demo'}</span>
            </button>
            {prog && (
              <button
                onClick={handleDownloadZip}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1 text-xs font-medium text-white shadow-xs hover:bg-slate-800 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Download ZIP
              </button>
            )}
          </div>
        </header>

        {/* BODY: Blank Centered Home OR Live Unified Agent Flow */}
        {isBlankHome ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-5 pb-14">
            <div className="flex w-full max-w-2xl flex-col items-center">
              <MascotLogo size={68} mood="idle" className="mb-4" />

              <h1 className="font-display text-center text-2xl sm:text-4xl font-semibold tracking-tight text-slate-900">
                Sebaiknya kita mulai dari mana?
              </h1>
              <p className="mt-2.5 text-center text-sm text-slate-500 max-w-lg">
                Tulis ide aplikasimu di bawah. Semua proses dari Analis, UI/UX, Programmer, hingga QA langsung tampil di sini.
              </p>

              {/* iPhone Frosted Glass Command Dock */}
              <div className="mt-7 flex w-full items-center gap-2 rounded-2xl border border-white/95 bg-white/85 px-3.5 py-2.5 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-2xl ring-1 ring-slate-200/70 focus-within:ring-2 focus-within:ring-[#007AFF]/50 transition">
                <button
                  type="button"
                  onClick={() => setSkillsOpen(true)}
                  aria-label="Atur Skill UI/UX"
                  title="Atur Skill UI/UX"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendPrompt();
                    }
                  }}
                  placeholder="Minta ProjectInDong buatkan aplikasi..."
                  className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-slate-100/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200/70 transition"
                >
                  <SlidersHorizontal className="h-3 w-3 text-[#007AFF]" />
                  {shortModel}
                </button>

                <button
                  type="button"
                  onClick={() => handleSendPrompt()}
                  disabled={!promptInput.trim()}
                  aria-label="Kirim prompt"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF] text-white shadow-xs hover:bg-[#0066D6] disabled:opacity-35 transition"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

              {/* iOS Segmented Mode Picker */}
              <div className="mt-4 inline-flex rounded-xl border border-slate-200/80 bg-white/75 p-1 shadow-2xs backdrop-blur-xl">
                {(
                  [
                    { id: 'guided', label: 'Bertahap (Rekomendasi)' },
                    { id: 'autopilot', label: 'Autopilot 4 Agent' },
                    { id: 'interview', label: 'Wawancara Analis' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPromptMode(m.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      promptMode === m.id
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Quick Ideas */}
              <div className="mt-7 flex flex-wrap justify-center gap-2">
                {QUICK_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setPromptInput(idea)}
                    className="rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs text-slate-700 shadow-2xs hover:border-[#007AFF]/40 hover:bg-white hover:text-slate-900 transition"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* LIVE UNIFIED AGENT FLOW STREAM (Semua di sini, tanpa pindah Studio!) */
          <div className="relative z-10 flex flex-1 flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-28 pt-2">
              <div className="mx-auto max-w-4xl space-y-5">
                {errorMsg && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                    {errorMsg}
                  </div>
                )}

                {/* Chat / Prompt History */}
                {activeProject.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start items-start gap-3'}`}
                  >
                    {m.role === 'assistant' && <MascotLogo size={36} mood="idle" className="mt-1" />}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'border border-white/90 bg-white/85 text-slate-800 shadow-2xs backdrop-blur-xl prose prose-sm prose-slate max-w-none'
                      }`}
                    >
                      {m.role === 'user' ? (
                        m.content
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      )}
                    </div>
                  </div>
                ))}

                {/* If in Interview mode and no spec yet: Offer 1-click Generate PRD */}
                {!spec && activeProject.messages.length > 0 && !loading && (
                  <div className="flex items-center justify-between rounded-2xl border border-white/90 bg-white/80 px-4 py-3 shadow-2xs backdrop-blur-xl">
                    <div className="text-xs text-slate-600">
                      Kelengkapan wawancara: <strong className="text-slate-900">{activeProject.readiness}%</strong>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          await runAnalystSpec(activeProject.messages);
                          triggerCelebrate();
                        } catch (err) {
                          setErrorMsg(err instanceof Error ? err.message : 'Gagal generate PRD.');
                        } finally {
                          setWorkingStage(null);
                          setWorkingLabel('');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0066D6] transition"
                    >
                      Buat PRD &amp; Diagram Sekarang
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* ===== STEP 1: HASIL ANALIS SISTEM (INLINE) ===== */}
                {spec && (
                  <section className="rounded-3xl border border-white/95 bg-white/85 p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-2xl animate-bimsalabim space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                      <div className="flex items-center gap-3">
                        <MascotLogo size={40} mood="idle" />
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF]">
                            Tahap 1 · Hasil Analis Sistem
                          </div>
                          <h2 className="font-display text-lg font-semibold text-slate-900">
                            {spec.project_title}
                          </h2>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100/90 p-1">
                        {(
                          [
                            { id: 'prd', label: 'PRD' },
                            { id: 'features', label: `Fitur (${spec.features?.length || 0})` },
                            { id: 'usecase', label: 'Use Case' },
                            { id: 'activity', label: 'Activity' },
                            { id: 'navigation', label: 'Navigasi' },
                            { id: 'bpmn', label: 'BPMN' },
                            { id: 'erd', label: 'ERD' },
                            { id: 'sequence', label: 'Sequence' },
                            { id: 'dfd', label: 'DFD' },
                            { id: 'plan', label: 'Risiko & Sprint' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setAnalystTab(t.id)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                              analystTab === t.id
                                ? 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {analystTab === 'prd' && (
                      <div className="space-y-3">
                        <p className="text-sm text-slate-600 leading-relaxed">{spec.summary}</p>
                        <div className="prose prose-sm prose-slate max-w-none rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{spec.prd_markdown}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                    {analystTab === 'features' && (
                      <div className="space-y-3">
                        {spec.features && spec.features.length > 0 ? (
                          <div className="grid gap-3 md:grid-cols-2">
                            {spec.features.map((ft) => (
                              <div key={ft.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                                      {ft.id}
                                    </span>
                                    <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                      {ft.module}
                                    </span>
                                  </div>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      ft.priority === 'Must-Have'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-amber-100 text-amber-700'
                                    }`}
                                  >
                                    {ft.priority}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="text-xs font-bold text-slate-900">{ft.name}</h3>
                                  <div className="text-[11px] text-slate-500">Role: {ft.role}</div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed">{ft.description}</p>
                                {ft.acceptance_criteria?.length > 0 && (
                                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600">
                                    {ft.acceptance_criteria.map((ac, idx) => (
                                      <li key={idx}>{ac}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Daftar fitur terstruktur belum tersedia pada analisis lama. Klik buat ulang analisis untuk melihat rincian fitur lengkap.
                          </p>
                        )}
                      </div>
                    )}
                    {analystTab === 'bpmn' && (
                      <MermaidViewer title="BPMN / Alur Proses Bisnis" chart={spec.diagrams?.bpmn_mermaid || ''} />
                    )}
                    {analystTab === 'erd' && (
                      <MermaidViewer title="ERD Database" chart={spec.diagrams?.erd_mermaid || ''} />
                    )}
                    {analystTab === 'sequence' && (
                      <MermaidViewer title="Sequence Diagram" chart={spec.diagrams?.sequence_mermaid || ''} />
                    )}
                    {analystTab === 'usecase' && (
                      <MermaidViewer title="Use Case Diagram" chart={spec.diagrams?.usecase_mermaid || ''} />
                    )}
                    {analystTab === 'activity' && (
                      <MermaidViewer title="Activity Diagram" chart={spec.diagrams?.activity_mermaid || ''} />
                    )}
                    {analystTab === 'navigation' && (
                      <MermaidViewer title="Struktur Navigasi Website" chart={spec.diagrams?.navigation_mermaid || ''} />
                    )}
                    {analystTab === 'dfd' && (
                      <MermaidViewer title="Data Flow Diagram (DFD)" chart={spec.diagrams?.dfd_mermaid || ''} />
                    )}
                    {analystTab === 'plan' && (
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Analisis Risiko
                          </h3>
                          {spec.risks?.map((r, i) => (
                            <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                              <div className="font-semibold text-slate-900">{r.risk}</div>
                              <div className="mt-1 text-slate-600">Mitigasi: {r.mitigation}</div>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Estimasi Sprint
                          </h3>
                          {spec.sprint_plan?.map((sp, i) => (
                            <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                              <div className="flex justify-between font-semibold text-slate-900">
                                <span>
                                  {sp.sprint}: {sp.focus}
                                </span>
                                <span className="text-[#007AFF]">{sp.estimate_days} hari</span>
                              </div>
                              <ul className="mt-1 list-disc pl-4 text-slate-600">
                                {sp.deliverables?.map((d, j) => (
                                  <li key={j}>{d}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* REKOMENDASI INTERAKTIF -> TAHAP 2 (UI/UX) */}
                    <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-slate-900">
                            Rekomendasi Berikutnya: Desain UI/UX &amp; Prototype
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Pilih gaya tampilan dan target layar, lalu klik jalankan.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSkillsOpen(true)}
                          className="text-xs font-semibold text-[#007AFF] hover:underline"
                        >
                          Skill UI/UX ({uiuxSkills.filter((s) => s.enabled).length})
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {UI_STYLE_OPTIONS.map((u) => {
                          const active = (activeProject.preferences?.uiStyleId ?? DEFAULT_PREFERENCES.uiStyleId) === u.id;
                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => updatePreferences({ uiStyleId: u.id })}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                                active
                                  ? 'border-[#007AFF] bg-[#007AFF] text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {u.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-slate-600">
                          Referensi Pinterest (Opsional — kosongkan untuk cari otomatis sesuai hasil Analis)
                        </label>
                        <input
                          type="text"
                          value={pinterestQuery}
                          onChange={(e) => setPinterestQuery(e.target.value)}
                          placeholder="Tempel URL Pin/Board Pinterest atau kata kunci (mis. clean clinic booking dashboard)"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#007AFF] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {DEVICE_TARGETS.map((d) => {
                            const active =
                              (activeProject.preferences?.deviceTarget ?? DEFAULT_PREFERENCES.deviceTarget) === d.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => updatePreferences({ deviceTarget: d.id })}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                                  active
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white text-slate-600 border border-slate-200'
                                }`}
                              >
                                {d.label}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleRunStage('uiux')}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0066D6] disabled:opacity-40 transition"
                        >
                          {uiux ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Buat Ulang UI/UX
                            </>
                          ) : (
                            <>
                              Lanjut Desain UI/UX
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ===== STEP 2: HASIL UI/UX DESIGNER (INLINE) ===== */}
                {uiux && (
                  <section className="rounded-3xl border border-white/95 bg-white/85 p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-2xl animate-bimsalabim space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                      <MascotLogo size={40} mood="idle" />
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF]">
                          Tahap 2 · Hasil UI/UX Designer
                        </div>
                        <h2 className="font-display text-lg font-semibold text-slate-900">
                          Design System &amp; Prototype Interaktif
                        </h2>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {uiux.design_system?.palette?.map((c, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <span className="h-4 w-4 rounded-full border border-slate-200" style={{ backgroundColor: c.hex }} />
                          <span className="font-medium text-slate-800">{c.name}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{c.hex}</span>
                        </div>
                      ))}
                    </div>

                    {/* Referensi Pinterest & Pemetaan Alur Analis */}
                    {(uiux.pinterest_references?.length || uiux.flow_mapping?.length) && (
                      <div className="grid gap-3 md:grid-cols-2">
                        {uiux.pinterest_references && uiux.pinterest_references.length > 0 && (
                          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5 space-y-2">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                              Referensi Desain Pinterest ({uiux.pinterest_references.length})
                            </div>
                            <div className="space-y-2">
                              {uiux.pinterest_references.map((ref, idx) => (
                                <a
                                  key={idx}
                                  href={ref.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block rounded-xl border border-white bg-white/90 p-2.5 text-xs hover:border-rose-200 transition"
                                >
                                  <div className="flex items-center justify-between gap-2 font-semibold text-slate-900">
                                    <span className="truncate">{ref.title}</span>
                                    <ExternalLink className="h-3 w-3 shrink-0 text-rose-500" />
                                  </div>
                                  <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">{ref.visual_dna}</p>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {uiux.flow_mapping && uiux.flow_mapping.length > 0 && (
                          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-3.5 space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-700">
                              <GitBranch className="h-3.5 w-3.5" />
                              Pemetaan 1:1 Alur Analis → Layar UI
                            </div>
                            <div className="space-y-1.5">
                              {uiux.flow_mapping.map((fm, idx) => (
                                <div key={idx} className="rounded-xl border border-white bg-white/90 px-3 py-2 text-xs">
                                  <div className="font-semibold text-slate-900">
                                    {idx + 1}. {fm.analyst_step}{' '}
                                    <span className="text-[#007AFF]">→ {fm.screen_name}</span>
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-slate-500">{fm.ui_action}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {uiux.applied_skills && uiux.applied_skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-500 mr-1">Skill Aktif:</span>
                        {uiux.applied_skills.map((sk, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}

                    {uiux.feature_coverage && uiux.feature_coverage.length > 0 && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                            Cakupan 1:1 Fitur Analis → UI/UX ({uiux.feature_coverage.length} Fitur Tercakup)
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {uiux.screens?.length || 0} Layar Interaktif
                          </span>
                        </div>
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {uiux.feature_coverage.map((fc, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 rounded-xl border border-white bg-white/90 px-3 py-1.5 text-[11px]"
                            >
                              <div className="min-w-0">
                                <span className="font-mono font-bold text-slate-900 mr-1.5">{fc.feature_id}</span>
                                <span className="font-medium text-slate-700">{fc.feature_name}</span>
                              </div>
                              <span className="shrink-0 rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                {fc.screen_name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      <iframe
                        title="UI/UX Live Prototype"
                        srcDoc={uiux.preview_html}
                        sandbox="allow-scripts allow-downloads"
                        className="h-[580px] w-full bg-white"
                      />
                    </div>

                    {/* REKOMENDASI INTERAKTIF -> TAHAP 3 (PROGRAMMER + PILIH BAHASA RINGAN) */}
                    <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4 space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          Rekomendasi Berikutnya: Bangun Kode Aplikasi (Programmer)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Pilih bahasa pemrograman ringan yang diinginkan, lalu klik jalankan.
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {LIGHTWEIGHT_STACKS.map((st) => {
                          const active = (activeProject.preferences?.stackId ?? DEFAULT_PREFERENCES.stackId) === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => updatePreferences({ stackId: st.id })}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                                active
                                  ? 'border-[#007AFF] bg-[#007AFF] text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span>{st.label}</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {st.badge}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleRunStage('programmer')}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0066D6] disabled:opacity-40 transition"
                        >
                          {prog ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Generate Ulang Kode
                            </>
                          ) : (
                            <>
                              Lanjut Bangun Kode
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* ===== STEP 3: HASIL PROGRAMMER (INLINE) ===== */}
                {prog && (
                  <section className="rounded-3xl border border-white/95 bg-white/85 p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-2xl animate-bimsalabim space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <MascotLogo size={40} mood="idle" />
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF]">
                            Tahap 3 · Hasil Programmer
                          </div>
                          <h2 className="font-display text-lg font-semibold text-slate-900">
                            Live App &amp; Source Code ({prog.files?.length || 0} File)
                          </h2>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-xl bg-slate-100 p-1">
                          <button
                            onClick={() => setCodeViewMode('preview')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                              codeViewMode === 'preview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </button>
                          <button
                            onClick={() => setCodeViewMode('files')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                              codeViewMode === 'files' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            <FileCode className="h-3.5 w-3.5" />
                            Kode
                          </button>
                        </div>
                        <button
                          onClick={handleDownloadZip}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          ZIP
                        </button>
                      </div>
                    </div>

                    {codeViewMode === 'preview' ? (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <iframe
                          title="Live App Preview"
                          srcDoc={prog.preview_html}
                          sandbox="allow-scripts allow-forms allow-modals"
                          className="h-[480px] w-full bg-white"
                        />
                      </div>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-[200px_1fr] overflow-hidden rounded-2xl border border-slate-200 bg-white min-h-[380px]">
                        <div className="border-r border-slate-200 bg-slate-50 p-2.5 space-y-1">
                          {prog.files?.map((f, idx) => (
                            <button
                              key={f.path}
                              onClick={() => setSelectedFileIdx(idx)}
                              className={`w-full text-left rounded-lg px-2.5 py-1.5 font-mono text-xs truncate ${
                                selectedFileIdx === idx
                                  ? 'bg-[#007AFF] text-white font-semibold'
                                  : 'text-slate-700 hover:bg-slate-200/60'
                              }`}
                            >
                              {f.path}
                            </button>
                          ))}
                        </div>
                        <div className="overflow-auto bg-slate-950 p-4">
                          <pre className="text-xs text-slate-100 leading-relaxed">
                            <code>{prog.files?.[selectedFileIdx]?.content || ''}</code>
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* REKOMENDASI INTERAKTIF -> TAHAP 4 (QA) */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          Rekomendasi Berikutnya: Audit Kualitas &amp; Keamanan (QA)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Cek kecocokan dengan PRD, test case, dan potensi bug sebelum dirilis.
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleRunStage('qa')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0066D6] disabled:opacity-40 transition"
                      >
                        {qa ? 'Audit Ulang (QA)' : 'Jalankan Audit QA'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </section>
                )}

                {/* ===== STEP 4: HASIL QA & TESTING (INLINE) ===== */}
                {qa && (
                  <section className="rounded-3xl border border-white/95 bg-white/85 p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-2xl animate-bimsalabim space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <MascotLogo size={40} mood="done" />
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                            Tahap 4 · Laporan QA &amp; Testing
                          </div>
                          <h2 className="font-display text-lg font-semibold text-slate-900">
                            Skor Kualitas: {qa.overall_score} / 100
                          </h2>
                        </div>
                      </div>
                      {qa.bugs?.length > 0 && (
                        <button
                          onClick={() => {
                            const bugPrompt = qa.bugs
                              .map((b) => `- [${b.severity}] ${b.file}: ${b.title}. Fix: ${b.fix_suggestion}`)
                              .join('\n');
                            handleRunStage('programmer', `Perbaiki temuan bug QA berikut:\n${bugPrompt}`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Perbaiki {qa.bugs.length} Bug Otomatis
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-slate-600">{qa.summary}</p>

                    {qa.bugs?.length > 0 && (
                      <div className="space-y-2">
                        {qa.bugs.map((b) => (
                          <div key={b.id} className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-xs">
                            <div className="flex items-center gap-2 font-semibold text-slate-900">
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                              <span>{b.title}</span>
                              <span className="ml-auto font-mono text-[11px] text-slate-500">{b.file}</span>
                            </div>
                            <p className="mt-1 text-slate-600">{b.fix_suggestion}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
                      {qa.test_cases?.map((tc) => (
                        <div key={tc.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                          <div>
                            <div className="font-semibold text-slate-800">
                              {tc.id}: {tc.scenario}
                            </div>
                            <div className="text-slate-500">{tc.expected}</div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${
                              tc.status === 'pass'
                                ? 'bg-emerald-50 text-emerald-700'
                                : tc.status === 'warn'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {tc.status.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* LIVE ANIMATED LOADING CARD (Animasi maskot berubah tiap perintah/stage!) */}
                {loading && workingStage && (
                  <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/90 p-5 shadow-[0_12px_36px_rgba(14,165,233,0.12)] backdrop-blur-2xl">
                    <div className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-sky-100">
                      <div className="h-full w-1/3 progress-sweep" />
                    </div>
                    <div className="flex items-center gap-4">
                      <MascotLogo size={64} mood={workingStage} />
                      <div className="space-y-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#007AFF]">
                          {workingStage === 'analyst'
                            ? 'Sistem Analis Berpikir'
                            : workingStage === 'uiux'
                              ? 'UI/UX Designer Merancang'
                              : workingStage === 'programmer'
                                ? 'Programmer Menulis Kode'
                                : 'QA Engineer Mengaudit'}
                        </div>
                        <p className="text-sm font-medium text-slate-800">{workingLabel}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={feedEndRef} />
              </div>
            </div>

            {/* FLOATING BOTTOM FROSTED GLASS PROMPT BAR */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#f5f8fc] via-[#f5f8fc]/90 to-transparent px-4 pb-4 pt-6">
              <div className="pointer-events-auto mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-white/95 bg-white/85 px-3.5 py-2 shadow-[0_12px_36px_rgba(15,23,42,0.1)] backdrop-blur-2xl ring-1 ring-slate-200/80 focus-within:ring-2 focus-within:ring-[#007AFF]/50">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendPrompt();
                    }
                  }}
                  placeholder={
                    !spec
                      ? 'Jawab Analis atau tambahkan detail ide...'
                      : 'Ketik revisi (contoh: tambah fitur export PDF atau ubah warna)...'
                  }
                  className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSendPrompt()}
                  disabled={loading || !promptInput.trim()}
                  aria-label="Kirim"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF] text-white hover:bg-[#0066D6] disabled:opacity-35 transition"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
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
        githubToken={settings.provider === 'github' ? settings.apiKey : ''}
        onChange={setUiuxSkills}
        onClose={() => setSkillsOpen(false)}
      />
    </div>
  );
}
