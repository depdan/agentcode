/**
 * Modul Skill UI/UX untuk Agent #2 (UI/UX Designer - ProjectInDong)
 * Menyediakan skill bawaan + dukungan skill hasil tarik dari GitHub / custom user.
 */

export type UiuxSkillSource = 'builtin' | 'github' | 'custom';

export interface UiuxSkill {
  id: string;
  name: string;
  category: string;
  badge: string;
  description: string;
  instructions: string;
  enabled: boolean;
  source: UiuxSkillSource;
  sourceUrl?: string;
}

export const DEFAULT_GITHUB_UIUX_REPO = 'https://github.com/Randianugraha/ui-ux';

export const BUILTIN_UIUX_SKILLS: UiuxSkill[] = [
  {
    id: 'skill_pinterest_reference',
    name: 'Pinterest Design Reference & Visual DNA',
    category: 'Reference',
    badge: 'Pinterest',
    description: 'Mengambil inspirasi visual dari Pinterest sesuai domain proyek lalu menerjemahkan DNA visualnya ke palet, tipografi, dan komposisi layout.',
    instructions: `Gunakan referensi visual Pinterest yang diberikan di konteks proyek untuk membentuk arah estetika:
- Ekstrak DNA Visual dari referensi Pinterest (arah estetika, proporsi warna 60-30-10, gaya kartu/tabel, tipografi, dan ritme whitespace) tanpa meniru mentah-mentah.
- Pastikan seluruh warna hasil adaptasi Pinterest tetap lolos kontras WCAG 2.1 AA (minimal 4.5:1 untuk teks).
- Cantumkan referensi Pinterest yang dipakai beserta alasan adaptasinya di field \`pinterest_references\` pada JSON output.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_analyst_traceability',
    name: 'Analyst Flow & BPMN Traceability',
    category: 'UX Flow',
    badge: '1:1 Analis',
    description: 'Memastikan 100% halaman, role aktor, dan langkah alur BPMN dari Analis terpetakan ke layar UI dan navigasi prototype.',
    instructions: `Wajib menjaga keterlacakan 1:1 antara dokumen Analis dan Desain UI/UX:
- Setiap halaman di \`uiux_handoff.pages\` dari Analis WAJIB hadir di array \`screens[]\` dan dapat dibuka lewat tab/navigasi interaktif di \`preview_html\`.
- Setiap langkah inti pada \`bpmn_mermaid\` dan \`uiux_handoff.user_flows\` WAJIB dipetakan di \`flow_mapping[]\` dan bisa disimulasikan di prototype.
- Gunakan nama aplikasi, aktor/role, metrik KPI, kolom tabel, dan tombol aksi yang 100% sesuai domain proyek dari Analis (dilarang membuat template generik atau UI di luar konteks PRD).`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_design_tokens',
    name: 'Design Tokens & Color System',
    category: 'Foundation',
    badge: 'Tokens',
    description: 'Menyusun palet warna semantik (primary, surface, border, status), skala spacing 4px/8px, dan radius konsisten.',
    instructions: `Terapkan sistem Design Tokens yang disiplin:
- Definisikan peran warna semantik jelas: Background/Surface, Primary CTA, Secondary/Neutral, Border, dan Semantic Status (Success, Warning, Danger).
- Hindari warna neon/gradien berlebihan; gunakan permukaan bersih dengan aksen kontras terukur (aturan 60-30-10).
- Gunakan skala spacing konsisten (kelipatan 4px/8px) dan border-radius seragam antar kartu, tombol, dan input.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_typography_hierarchy',
    name: 'Typography & Visual Hierarchy',
    category: 'Visual',
    badge: 'Type',
    description: 'Mengatur font pairing, skala heading-body, focal point utama, dan ritme baca agar layar langsung mudah dipindai.',
    instructions: `Terapkan hierarki visual dan tipografi yang jelas:
- Tentukan 1 focal point utama per layar (judul + aksi primer yang langsung terlihat).
- Gunakan perbedaan ukuran & bobot tegas antara H1/H2, subheading, body text (minimal 14px), dan caption/meta.
- Batasi panjang baris teks deskriptif agar nyaman dibaca dan jaga whitespace antar-section.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_accessibility_wcag',
    name: 'Accessibility (WCAG 2.1 AA)',
    category: 'A11y',
    badge: 'WCAG AA',
    description: 'Menjamin kontras warna >= 4.5:1, label form semantik, navigasi keyboard, focus ring jelas, dan tap target >= 44px.',
    instructions: `Wajib penuhi standar aksesibilitas WCAG 2.1 AA di prototype HTML:
- Rasio kontras teks normal minimal 4.5:1 dan teks besar/UI control minimal 3:1.
- Setiap input form harus memiliki <label> eksplisit, atribut aria-label untuk tombol ikon, dan semantic HTML (<header>, <nav>, <main>, <button>).
- Sediakan focus-visible ring yang jelas untuk pengguna keyboard dan ukuran area klik tombol minimal 40-44px.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_responsive_layout',
    name: 'Responsive & Mobile-First Grid',
    category: 'Layout',
    badge: 'Responsive',
    description: 'Memastikan tata letak adaptif dari mobile ke desktop tanpa horizontal scroll, dengan navigasi dan tabel responsif.',
    instructions: `Bangun layout responsif (mobile-first) di prototype HTML:
- Gunakan grid/flex Tailwind responsif (grid-cols-1 md:grid-cols-2 lg:grid-cols-4) yang tidak pecah di layar sempit maupun lebar.
- Bungkus tabel data dengan overflow-x-auto agar tidak memicu horizontal scroll halaman.
- Pastikan header/sidebar mudah diakses di desktop dan rapi di mobile.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_component_states',
    name: 'Component States & Micro-Interactions',
    category: 'Interaction',
    badge: 'States',
    description: 'Melengkapi tombol, form, dan data dengan state hover, active, disabled, loading, empty state, serta feedback aksi.',
    instructions: `Sertakan state komponen & micro-interaction yang terasa hidup:
- Semua elemen interaktif (tombol, tab, card, input) memiliki state hover, focus, active, dan transisi halus (transition-colors / duration-150).
- Tampilkan feedback nyata pada prototype HTML (misal: filter tab bekerja, modal/drawer bisa dibuka-tutup, toast notifikasi saat submit form, atau empty state saat pencarian kosong).
- Cantumkan spesifikasi state komponen (default, hover, loading, error, empty) di programmer_handoff.`,
    enabled: true,
    source: 'builtin',
  },
  {
    id: 'skill_usability_heuristics',
    name: 'Usability Heuristics & UX Copy',
    category: 'UX Audit',
    badge: 'Nielsen',
    description: 'Menerapkan 10 Usability Heuristics Nielsen, copywriting natural bahasa Indonesia, dan mencegah pola desain generik.',
    instructions: `Terapkan 10 Usability Heuristics Nielsen & UX Copy yang bersih:
- Visibility of system status: tampilkan badge status, progres, dan jumlah item secara jelas.
- Error prevention: beri helper text singkat, placeholder realistis, dan konfirmasi sebelum aksi destruktif.
- Gunakan bahasa Indonesia yang natural, ringkas, dan berorientasi aksi pada CTA (hindari teks placeholder "Lorem ipsum" atau label generik).`,
    enabled: true,
    source: 'builtin',
  },
];

/**
 * Menggabungkan system prompt dasar UI/UX dengan seluruh skill aktif.
 */
export function buildUiuxSystemPrompt(basePrompt: string, skills?: UiuxSkill[]): string {
  const activeSkills = (skills ?? []).filter((s) => s && s.enabled && s.instructions?.trim());
  if (activeSkills.length === 0) return basePrompt;

  const skillsSection = activeSkills
    .map(
      (s, idx) =>
        `### Skill ${idx + 1}: ${s.name} [${s.category}${s.source === 'github' ? ' · GitHub' : ''}]\n${s.instructions.trim()}`
    )
    .join('\n\n');

  return `${basePrompt}

## UI/UX Skills Aktif (${activeSkills.length} Skill — WAJIB Diterapkan):
Ikuti seluruh panduan skill berikut saat menyusun design_system, screens, preview_html, dan programmer_handoff. Cantumkan nama skill yang diterapkan pada array \`applied_skills\` di JSON output.

${skillsSection}`;
}
