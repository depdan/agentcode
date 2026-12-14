'use client';

import { useEffect, useId, useState } from 'react';
import { Copy, Check, Download, Code2, Eye } from 'lucide-react';

interface MermaidViewerProps {
  chart: string;
  title: string;
}

export default function MermaidViewer({ chart, title }: MermaidViewerProps) {
  const uid = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      if (!chart?.trim()) {
        setSvg('');
        setError(null);
        return;
      }
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: 'neutral',
          securityLevel: 'loose',
          flowchart: { curve: 'basis', htmlLabels: false },
        });
        const { svg: rendered } = await mermaid.render(`mmd_${uid}_${Date.now()}`, chart.trim());
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Gagal merender diagram Mermaid.');
          setSvg('');
        }
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, uid]);

  const handleCopy = () => {
    navigator.clipboard.writeText(chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">{title}</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            {showCode ? <Eye className="h-3.5 w-3.5" /> : <Code2 className="h-3.5 w-3.5" />}
            {showCode ? 'Visual' : 'Kode'}
          </button>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Tersalin' : 'Copy'}
          </button>
          {svg && (
            <button
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Download className="h-3.5 w-3.5" />
              SVG
            </button>
          )}
        </div>
      </div>

      <div className="p-4 overflow-x-auto">
        {showCode || error ? (
          <div>
            {error && (
              <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Diagram belum bisa dirender visual ({error}). Menampilkan kode Mermaid:
              </div>
            )}
            <pre className="rounded-lg bg-zinc-950 p-4 text-xs text-zinc-100 overflow-x-auto">
              <code>{chart}</code>
            </pre>
          </div>
        ) : svg ? (
          <div
            className="flex justify-center min-h-[220px] [&>svg]:max-w-full [&>svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="py-10 text-center text-xs text-zinc-400">Memuat diagram...</div>
        )}
      </div>
    </div>
  );
}
