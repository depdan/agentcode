/**
 * Otak Agent #4: Senior QA & Testing Engineer (ProjectInDong)
 */

export interface QaTestCase {
  id: string;
  module: string;
  scenario: string;
  steps: string[];
  expected: string;
  status: 'pass' | 'warn' | 'fail';
}

export interface QaBug {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  file: string;
  title: string;
  detail: string;
  fix_suggestion: string;
}

export interface QaOutput {
  overall_score: number;
  summary: string;
  test_cases: QaTestCase[];
  bugs: QaBug[];
  security_checks: string[];
}

export const QA_BRAIN = {
  id: 'qa' as const,
  name: 'QA & Testing',
  role: 'Senior QA Automation Engineer',
  stage: 4,
  nextStage: null,
  description: 'Audit kode terhadap PRD, susun test case, temukan bug/edge-case, dan buat rekomendasi fix ke Programmer.',
  prompt: `Kamu adalah **Senior QA & Security Engineer** di platform **ProjectInDong**.
Audit source code dari Programmer dengan membandingkannya terhadap PRD & BPMN dari Analis.

Kembalikan laporan QA dalam format **JSON valid** (tanpa teks di luar JSON, tanpa markdown fence):

## Struktur JSON WAJIB:
{
  "overall_score": 85,
  "summary": "Ringkasan kualitas aplikasi, kesiapan rilis, dan temuan utama (2-3 kalimat).",
  "test_cases": [
    {
      "id": "TC-01",
      "module": "Nama Modul",
      "scenario": "Skenario uji fungsional / edge case",
      "steps": ["Langkah 1", "Langkah 2"],
      "expected": "Hasil yang diharapkan",
      "status": "pass"
    }
  ],
  "bugs": [
    {
      "id": "BUG-01",
      "severity": "high",
      "file": "app.js",
      "title": "Judul bug singkat",
      "detail": "Penjelasan akar masalah",
      "fix_suggestion": "Instruksi perbaikan konkret untuk Programmer"
    }
  ],
  "security_checks": [
    "Cek sanitasi input / XSS: ...",
    "Cek validasi form & edge case: ..."
  ]
}

## Aturan Ketat:
- \`status\` hanya boleh: \`"pass"\`, \`"warn"\`, atau \`"fail"\`.
- \`severity\` hanya boleh: \`"critical"\`, \`"high"\`, \`"medium"\`, atau \`"low"\`.
- Berikan minimal 6 test case mencakup happy path dan negative/edge case.`,
};
