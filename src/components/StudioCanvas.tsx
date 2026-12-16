'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText,
  GitBranch,
  Palette,
  Code2,
  ShieldCheck,
  Download,
  Eye,
  FileCode,
  AlertTriangle,
  CheckCircle2,
  Wrench,
} from 'lucide-react';
import type { ProjectData } from '@/types/project';
import MermaidViewer from './MermaidViewer';

export type CanvasTab = 'prd' | 'diagrams' | 'uiux' | 'code' | 'qa';

interface StudioCanvasProps {
  project: ProjectData;
  activeTab: CanvasTab;
  revealKey?: number;
  onTabChange: (tab: CanvasTab) => void;
  onDownloadZip: () => void;
  onSendBugsToProgrammer: (bugPrompt: string) => void;
}

export default function StudioCanvas({
  project,
  activeTab,
  revealKey = 0,
  onTabChange,
  onDownloadZip,
  onSendBugsToProgrammer,
}: StudioCanvasProps) {
  const [diagramSubTab, setDiagramSubTab] = useState<'usecase' | 'activity' | 'navigation' | 'bpmn' | 'erd' | 'sequence' | 'dfd'>('usecase');
  const [codeViewMode, setCodeViewMode] = useState<'preview' | 'files'>('preview');
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);

  const tabs: { id: CanvasTab; label: string; icon: React.ReactNode; hasData: boolean }[] = [
    { id: 'prd', label: 'PRD', icon: <FileText className="h-3.5 w-3.5" />, hasData: !!project.analystSpec },
    { id: 'diagrams', label: 'BPMN & Diagram', icon: <GitBranch className="h-3.5 w-3.5" />, hasData: !!project.analystSpec },
    { id: 'uiux', label: 'UI/UX', icon: <Palette className="h-3.5 w-3.5" />, hasData: !!project.uiuxOutput },
    { id: 'code', label: 'Code & Preview', icon: <Code2 className="h-3.5 w-3.5" />, hasData: !!project.programmerOutput },
    { id: 'qa', label: 'QA Report', icon: <ShieldCheck className="h-3.5 w-3.5" />, hasData: !!project.qaOutput },
  ];

  const spec = project.analystSpec;
  const uiux = project.uiuxOutput;
  const prog = project.programmerOutput;
  const qa = project.qaOutput;

  return (
    <div className="flex h-full flex-col bg-zinc-50/50">
      {/* Canvas Header Tabs */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`relative flex items-center gap-1.5 whitespace-nowrap px-3 py-3 text-xs font-medium transition ${
                activeTab === t.id
                  ? 'text-indigo-600'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.hasData && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
              {activeTab === t.id && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {prog && (
          <button
            onClick={onDownloadZip}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download ZIP
          </button>
        )}
      </div>

      {/* Canvas Body */}
      <div key={`${activeTab}-${revealKey}`} className="flex-1 overflow-y-auto p-5 animate-bimsalabim">
        {/* PRD TAB */}
        {activeTab === 'prd' && (
          spec ? (
            <div className="mx-auto max-w-3xl space-y-5">
              <div className="rounded-xl border border-zinc-200 bg-white p-6">
                <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  Product Requirements Document
                </span>
                <h2 className="mt-2 text-xl font-bold text-zinc-900">{spec.project_title}</h2>
                <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">{spec.summary}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-6 prose prose-sm prose-zinc max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{spec.prd_markdown}</ReactMarkdown>
              </div>

              {/* Risks & Sprint Plan */}
              {(spec.risks?.length || spec.sprint_plan?.length) && (
                <div className="grid gap-4 lg:grid-cols-2">
                  {spec.risks && spec.risks.length > 0 && (
                    <div className="rounded-xl border border-zinc-200 bg-white p-5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                        Analisis Risiko ({spec.risks.length})
                      </h3>
                      <div className="space-y-2.5">
                        {spec.risks.map((r, i) => (
                          <div key={i} className="rounded-lg border border-zinc-100 bg-zinc-50 p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-zinc-900">{r.risk}</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  r.impact === 'High'
                                    ? 'bg-rose-100 text-rose-700'
                                    : r.impact === 'Medium'
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-zinc-200 text-zinc-700'
                                }`}
                              >
                                {r.impact}
                              </span>
                            </div>
                            <p className="mt-1 text-zinc-600">Mitigasi: {r.mitigation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {spec.sprint_plan && spec.sprint_plan.length > 0 && (
                    <div className="rounded-xl border border-zinc-200 bg-white p-5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                        Estimasi Sprint ({spec.sprint_plan.reduce((s, x) => s + (x.estimate_days || 0), 0)} Hari)
                      </h3>
                      <div className="space-y-2.5">
                        {spec.sprint_plan.map((sp, i) => (
                          <div key={i} className="rounded-lg border border-zinc-100 bg-zinc-50 p-3 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-zinc-900">
                                {sp.sprint}: {sp.focus}
                              </span>
                              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                {sp.estimate_days} hari
                              </span>
                            </div>
                            <ul className="mt-1.5 list-disc pl-4 text-zinc-600 space-y-0.5">
                              {sp.deliverables?.map((d, j) => (
                                <li key={j}>{d}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <EmptyCanvas
              title="Belum ada PRD"
              desc="Mulai chat dengan Analis di panel kiri, lalu klik 'Generate PRD & BPMN' setelah kebutuhan jelas."
            />
          )
        )}

        {/* DIAGRAMS TAB */}
        {activeTab === 'diagrams' && (
          spec ? (
            <div className="mx-auto max-w-4xl space-y-4">
              <div className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-white p-1 gap-0.5">
                {(
                  [
                    { id: 'usecase', label: 'Use Case' },
                    { id: 'activity', label: 'Activity Diagram' },
                    { id: 'navigation', label: 'Struktur Navigasi' },
                    { id: 'bpmn', label: 'BPMN Swimlane' },
                    { id: 'erd', label: 'ERD Database' },
                    { id: 'sequence', label: 'Sequence' },
                    { id: 'dfd', label: 'DFD' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDiagramSubTab(d.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      diagramSubTab === d.id
                        ? 'bg-zinc-900 text-white'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {diagramSubTab === 'bpmn' && (
                <MermaidViewer title="BPMN / Alur Proses Bisnis" chart={spec.diagrams?.bpmn_mermaid || ''} />
              )}
              {diagramSubTab === 'erd' && (
                <MermaidViewer title="Entity Relationship Diagram (ERD)" chart={spec.diagrams?.erd_mermaid || ''} />
              )}
              {diagramSubTab === 'sequence' && (
                <MermaidViewer title="Sequence Diagram" chart={spec.diagrams?.sequence_mermaid || ''} />
              )}
              {diagramSubTab === 'usecase' && (
                <MermaidViewer title="Use Case Diagram" chart={spec.diagrams?.usecase_mermaid || ''} />
              )}
              {diagramSubTab === 'activity' && (
                <MermaidViewer title="Activity Diagram" chart={spec.diagrams?.activity_mermaid || ''} />
              )}
              {diagramSubTab === 'navigation' && (
                <MermaidViewer title="Struktur Navigasi Website" chart={spec.diagrams?.navigation_mermaid || ''} />
              )}
              {diagramSubTab === 'dfd' && (
                <MermaidViewer title="Data Flow Diagram (DFD)" chart={spec.diagrams?.dfd_mermaid || ''} />
              )}
            </div>
          ) : (
            <EmptyCanvas
              title="Belum ada Diagram BPMN / ERD"
              desc="Diagram BPMN, ERD, dan Sequence otomatis dibuat bersama dokumen PRD oleh Agent Analis."
            />
          )
        )}

        {/* UI/UX TAB */}
        {activeTab === 'uiux' && (
          uiux ? (
            <div className="space-y-5">
              {/* Palette & Screens */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Design Tokens</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {uiux.design_system?.palette?.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-lg border border-zinc-200 px-2.5 py-1.5">
                        <span className="h-4 w-4 rounded-full border border-zinc-200" style={{ backgroundColor: c.hex }} />
                        <div className="text-[11px]">
                          <div className="font-semibold text-zinc-800">{c.name}</div>
                          <div className="text-zinc-500">{c.hex}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-zinc-600">{uiux.design_system?.typography}</p>
                  {uiux.applied_skills && uiux.applied_skills.length > 0 && (
                    <div className="mt-3 border-t border-zinc-100 pt-2.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Skill UI/UX Diterapkan
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {uiux.applied_skills.map((sk, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Daftar Layar ({uiux.screens?.length || 0})</h3>
                  <ul className="mt-2.5 space-y-2">
                    {uiux.screens?.map((s, i) => (
                      <li key={i} className="text-xs">
                        <span className="font-semibold text-zinc-900">{s.name}:</span>{' '}
                        <span className="text-zinc-600">{s.description}</span>
                      </li>
                    ))}
                  </ul>
                  {uiux.pinterest_references && uiux.pinterest_references.length > 0 && (
                    <div className="mt-3 border-t border-zinc-100 pt-2.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-600 mb-1.5">
                        Referensi Pinterest
                      </div>
                      <ul className="space-y-1">
                        {uiux.pinterest_references.map((ref, idx) => (
                          <li key={idx} className="text-[11px]">
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-indigo-600 hover:underline"
                            >
                              {ref.title}
                            </a>
                            <span className="text-zinc-500"> · {ref.visual_dna}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Live Prototype Preview */}
              <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50 px-4 py-2">
                  <span className="text-xs font-semibold text-zinc-700">Live UI/UX Prototype Preview</span>
                  <span className="text-[11px] text-zinc-400">Interactive HTML Sandbox</span>
                </div>
                <iframe
                  title="UI/UX Prototype Preview"
                  srcDoc={uiux.preview_html}
                  sandbox="allow-scripts"
                  className="h-[540px] w-full bg-white"
                />
              </div>
            </div>
          ) : (
            <EmptyCanvas
              title="Belum ada Desain UI/UX"
              desc="Pindah ke tahap 2 (UI/UX) di stepper atas lalu klik Generate Desain untuk membuat prototype."
            />
          )
        )}

        {/* CODE & PREVIEW TAB */}
        {activeTab === 'code' && (
          prog ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-1">
                  <button
                    onClick={() => setCodeViewMode('preview')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                      codeViewMode === 'preview' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Live App Preview
                  </button>
                  <button
                    onClick={() => setCodeViewMode('files')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                      codeViewMode === 'files' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
                    }`}
                  >
                    <FileCode className="h-3.5 w-3.5" />
                    Source Files ({prog.files?.length || 0})
                  </button>
                </div>
                <p className="hidden sm:block text-xs text-zinc-500 truncate max-w-md">{prog.architecture_summary}</p>
              </div>

              {codeViewMode === 'preview' ? (
                <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                  <iframe
                    title="Programmer Live App Preview"
                    srcDoc={prog.preview_html}
                    sandbox="allow-scripts allow-forms allow-modals"
                    className="h-[580px] w-full bg-white"
                  />
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-[220px_1fr] rounded-xl border border-zinc-200 bg-white overflow-hidden min-h-[540px]">
                  <div className="border-r border-zinc-200 bg-zinc-50 p-3 space-y-1">
                    <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Files
                    </div>
                    {prog.files?.map((f, idx) => (
                      <button
                        key={f.path}
                        onClick={() => setSelectedFileIdx(idx)}
                        className={`w-full text-left rounded-md px-2.5 py-1.5 text-xs font-mono truncate transition ${
                          selectedFileIdx === idx
                            ? 'bg-indigo-50 text-indigo-700 font-semibold'
                            : 'text-zinc-700 hover:bg-zinc-200/60'
                        }`}
                      >
                        {f.path}
                      </button>
                    ))}
                  </div>
                  <div className="overflow-auto bg-zinc-950 p-4">
                    <pre className="text-xs text-zinc-100 leading-relaxed">
                      <code>{prog.files?.[selectedFileIdx]?.content || ''}</code>
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyCanvas
              title="Belum ada Source Code"
              desc="Pindah ke tahap 3 (Programmer) untuk generate kode aplikasi + live preview + paket ZIP."
            />
          )
        )}

        {/* QA TAB */}
        {activeTab === 'qa' && (
          qa ? (
            <div className="mx-auto max-w-4xl space-y-5">
              {/* Score Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">QA Audit Score</span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-zinc-900">{qa.overall_score}</span>
                    <span className="text-sm text-zinc-400">/ 100</span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-600 max-w-xl">{qa.summary}</p>
                </div>

                {qa.bugs?.length > 0 && (
                  <button
                    onClick={() => {
                      const summary = qa.bugs
                        .map((b) => `- [${b.severity.toUpperCase()}] ${b.file}: ${b.title} -> Fix: ${b.fix_suggestion}`)
                        .join('\n');
                      onSendBugsToProgrammer(`Perbaiki semua temuan bug dari QA berikut:\n${summary}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Kirim {qa.bugs.length} Bug ke Programmer
                  </button>
                )}
              </div>

              {/* Bugs */}
              {qa.bugs?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Temuan Bug ({qa.bugs.length})</h3>
                  {qa.bugs.map((b) => (
                    <div key={b.id} className="rounded-xl border border-zinc-200 bg-white p-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                          {b.severity}
                        </span>
                        <span className="text-xs font-semibold text-zinc-900">{b.title}</span>
                        <span className="ml-auto font-mono text-[11px] text-zinc-400">{b.file}</span>
                      </div>
                      <p className="mt-2 text-xs text-zinc-600">{b.detail}</p>
                      <p className="mt-1.5 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                        <span className="font-semibold">Saran Fix:</span> {b.fix_suggestion}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Test Cases */}
              <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <div className="border-b border-zinc-100 bg-zinc-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Test Cases ({qa.test_cases?.length || 0})
                </div>
                <div className="divide-y divide-zinc-100">
                  {qa.test_cases?.map((tc) => (
                    <div key={tc.id} className="flex items-start justify-between gap-4 p-4 text-xs">
                      <div>
                        <div className="font-semibold text-zinc-900">
                          {tc.id} — {tc.scenario}
                        </div>
                        <div className="mt-0.5 text-zinc-500">Modul: {tc.module} · Expected: {tc.expected}</div>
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
              </div>
            </div>
          ) : (
            <EmptyCanvas
              title="Belum ada Laporan QA"
              desc="Pindah ke tahap 4 (QA & Testing) untuk mengaudit kode dari Programmer terhadap PRD."
            />
          )
        )}
      </div>
    </div>
  );
}

function EmptyCanvas({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center px-6">
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-8 py-10 max-w-md">
        <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
        <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
