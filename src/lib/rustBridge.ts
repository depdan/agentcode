import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface MermaidValidationResult {
  engine: 'rust' | 'ts-fallback';
  ok: boolean;
  lines: number;
  errors: string[];
  warnings: string[];
}

export interface CodeFinding {
  severity: 'critical' | 'high' | 'medium' | 'low';
  rule: string;
  line: number;
  message: string;
}

export interface CodeScanResult {
  engine: 'rust' | 'ts-fallback';
  score: number;
  findings: CodeFinding[];
}

function getRustBinaryPath(): string | null {
  const binName = process.platform === 'win32' ? 'projectindong-core.exe' : 'projectindong-core';
  const candidate = path.join(process.cwd(), 'rust-core', 'target', 'release', binName);
  return fs.existsSync(candidate) ? candidate : null;
}

export function runMermaidValidator(chart: string): MermaidValidationResult {
  const bin = getRustBinaryPath();
  if (bin) {
    try {
      const stdout = execFileSync(bin, ['validate-mermaid'], {
        input: chart,
        encoding: 'utf-8',
        timeout: 3000,
      });
      return JSON.parse(stdout) as MermaidValidationResult;
    } catch {
      // Fallback ke TS jika binary gagal dieksekusi
    }
  }

  const trimmed = chart.trim();
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!trimmed) {
    errors.push('Diagram Mermaid kosong.');
  } else {
    const first = trimmed.split('\n')[0].trim();
    const valid = ['flowchart', 'graph', 'erDiagram', 'sequenceDiagram', 'stateDiagram', 'classDiagram'];
    if (!valid.some((h) => first.startsWith(h))) {
      errors.push(`Header Mermaid tidak valid: '${first}'`);
    }
    if ((trimmed.match(/"/g)?.length || 0) % 2 !== 0) {
      errors.push('Tanda kutip ganda (") tidak seimbang.');
    }
    if (/<script|<div/i.test(trimmed)) {
      warnings.push('Hindari tag HTML mentah di dalam label Mermaid.');
    }
  }

  return {
    engine: 'ts-fallback',
    ok: errors.length === 0,
    lines: trimmed ? trimmed.split('\n').filter((l) => l.trim()).length : 0,
    errors,
    warnings,
  };
}

export function runStaticCodeScan(source: string): CodeScanResult {
  const bin = getRustBinaryPath();
  if (bin) {
    try {
      const stdout = execFileSync(bin, ['scan-code'], {
        input: source,
        encoding: 'utf-8',
        timeout: 3000,
      });
      return JSON.parse(stdout) as CodeScanResult;
    } catch {
      // Fallback ke TS
    }
  }

  const rules: { needle: string; severity: CodeFinding['severity']; rule: string; message: string }[] = [
    { needle: 'eval(', severity: 'critical', rule: 'NO_EVAL', message: 'Penggunaan eval() berisiko RCE / XSS.' },
    { needle: 'innerHTML', severity: 'high', rule: 'XSS_INNERHTML', message: 'Assign ke innerHTML rawan XSS jika tidak di-escape.' },
    { needle: 'dangerouslySetInnerHTML', severity: 'high', rule: 'XSS_DANGEROUS_HTML', message: 'Pastikan HTML sudah disanitasi.' },
    { needle: 'document.write(', severity: 'medium', rule: 'NO_DOC_WRITE', message: 'Hindari document.write().' },
    { needle: 'ghp_', severity: 'critical', rule: 'SECRET_LEAK', message: 'Kemungkinan GitHub Token hardcoded.' },
    { needle: 'AIza', severity: 'critical', rule: 'SECRET_LEAK', message: 'Kemungkinan Gemini API Key hardcoded.' },
    { needle: 'TODO', severity: 'low', rule: 'INCOMPLETE_CODE', message: 'Masih ada placeholder TODO.' },
  ];

  const findings: CodeFinding[] = [];
  source.split('\n').forEach((lineText, idx) => {
    for (const r of rules) {
      if (lineText.includes(r.needle)) {
        findings.push({ severity: r.severity, rule: r.rule, line: idx + 1, message: r.message });
      }
    }
  });

  const penalty = findings.reduce(
    (acc, f) => acc + (f.severity === 'critical' ? 25 : f.severity === 'high' ? 15 : f.severity === 'medium' ? 8 : 3),
    0
  );

  return {
    engine: 'ts-fallback',
    score: Math.max(0, 100 - penalty),
    findings,
  };
}
