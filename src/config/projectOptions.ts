export interface StackOption {
  id: string;
  label: string;
  badge: string;
  promptHint: string;
}

export interface UiStyleOption {
  id: string;
  label: string;
  promptHint: string;
}

export const LIGHTWEIGHT_STACKS: StackOption[] = [
  {
    id: 'html-tailwind-js',
    label: 'HTML + Tailwind + Vanilla JS',
    badge: 'Paling Ringan',
    promptHint: 'Gunakan HTML5, Tailwind CSS CDN, dan Vanilla JavaScript (tanpa build step, super ringan, simpan state di localStorage + sertakan schema.sql).',
  },
  {
    id: 'php-native-tailwind',
    label: 'PHP Native + Tailwind',
    badge: 'XAMPP Ready',
    promptHint: 'Gunakan PHP 8 Native (tanpa framework berat) + Tailwind CSS CDN + MySQL PDO (sertakan index.php, api.php, dan schema.sql). Untuk preview_html tetap buat simulasi HTML/JS mandiri.',
  },
  {
    id: 'vue3-cdn-tailwind',
    label: 'Vue 3 CDN + Tailwind',
    badge: 'Reaktif Ringan',
    promptHint: 'Gunakan Vue 3 via CDN (Composition API) + Tailwind CSS CDN dalam struktur file ringkas tanpa bundler berat.',
  },
  {
    id: 'nextjs-tailwind',
    label: 'Next.js + Tailwind (TS)',
    badge: 'Full-Stack',
    promptHint: 'Gunakan Next.js App Router (TypeScript) + Tailwind CSS untuk source files, dan buat preview_html HTML5 mandiri yang merepresentasikan UI & interaksi utamanya.',
  },
  {
    id: 'python-fastapi-htmx',
    label: 'Python FastAPI + HTMX',
    badge: 'Backend Ringan',
    promptHint: 'Gunakan Python FastAPI (main.py) + Jinja2/HTML + HTMX + Tailwind CDN yang super ringan. Untuk preview_html tetap buat simulasi HTML/JS interaktif mandiri.',
  },
  {
    id: 'python-mas-langchain',
    label: 'Python AI (LangChain / CrewAI)',
    badge: 'Agentic MAS',
    promptHint: 'Gunakan arsitektur Python agentic workflow (LangChain/CrewAI/AutoGen) + REST API + Dockerfile, dan sertakan preview_html interaktif untuk simulasi UI.',
  },
];

export const UI_STYLE_OPTIONS: UiStyleOption[] = [
  {
    id: 'clean-light',
    label: 'Clean Light Minimalist',
    promptHint: 'Desain Clean Light ala Notion/Linear: latar putih bersih, border halus zinc-200, aksen indigo/sky, tipografi rapi.',
  },
  {
    id: 'modern-saas',
    label: 'Modern SaaS Dashboard',
    promptHint: 'Desain Modern SaaS Pro: sidebar navigasi rapi, kartu KPI menonjol, tabel data bersih, aksen biru/emerald.',
  },
  {
    id: 'playful-rounded',
    label: 'Playful Rounded & Cerah',
    promptHint: 'Desain modern ramah: sudut rounded besar, aksen warna cerah segar, ikon jelas, cocok untuk aplikasi konsumen/UMKM.',
  },
  {
    id: 'glassmorphism',
    label: 'Soft Glassmorphism',
    promptHint: 'Desain modern translucent lembut: efek backdrop blur ringan, gradien pastel halus, kartu melayang elegan.',
  },
  {
    id: 'dark-pro',
    label: 'Dark Sleek Studio',
    promptHint: 'Desain Dark Mode elegan ala Vercel/Linear Dark: latar zinc-950, kartu zinc-900, aksen cyan/indigo kontras tinggi.',
  },
];

export const DEVICE_TARGETS = [
  { id: 'responsive', label: 'Desktop & HP (Responsif)' },
  { id: 'mobile-first', label: 'Mobile-First (Fokus HP)' },
  { id: 'desktop-dashboard', label: 'Desktop Dashboard' },
] as const;

export interface ProjectPreferences {
  stackId: string;
  uiStyleId: string;
  deviceTarget: (typeof DEVICE_TARGETS)[number]['id'];
}

export const DEFAULT_PREFERENCES: ProjectPreferences = {
  stackId: 'html-tailwind-js',
  uiStyleId: 'clean-light',
  deviceTarget: 'responsive',
};
