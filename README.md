<p align="center">
  <img src="./public/logo.jpg" alt="ProjectInDong Logo" width="96" />
</p>

<h1 align="center">ProjectInDong</h1>

<p align="center">
  <strong>Multi-Agent AI Software Studio</strong> — Ubah ide mentah menjadi PRD, Diagram BPMN/ERD, Prototype UI/UX, Source Code, hingga Laporan QA secara interaktif dalam satu workspace.
</p>

---

## Alur Kerja Pipeline

```mermaid
flowchart LR
  P["Project"] --> A["1. Analis Sistem<br/>(Interview, PRD, BPMN, ERD, Sequence, Use Case, DFD)"]
  A --> U["2. UI/UX Designer<br/>(Design System & Live Prototype)"]
  U --> C["3. Programmer<br/>(Source Code, Live App & ZIP)"]
  C --> Q["4. QA & Testing<br/>(Audit, Test Cases & Bug Loop)"]
  Q -. "Kirim Bug untuk Fix" .-> C
```

## Fitur Utama

- **4 Agent Spesialis Terintegrasi:**
  1. **Analis Sistem:** Wawancara interaktif 5 pilar (hybrid **BMAD-METHOD + MetaGPT + IEEE-830**), indikator kelengkapan otomatis, lalu sintesis **PRD**, **5 Diagram Mermaid** (**BPMN Swimlane**, **ERD**, **Sequence**, **Use Case**, **DFD**) dengan export SVG, serta **Analisis Risiko & Estimasi Sprint**.
  2. **UI/UX Designer:** Menghasilkan design tokens (palet warna, tipografi), daftar layar, dan **Live Prototype HTML/Tailwind** interaktif di sandbox iframe.
  3. **Programmer:** Menghasilkan source code modular (HTML/CSS/JS/SQL), **Live App Preview**, file explorer, dan **Download ZIP**.
  4. **QA & Testing:** Audit kode terhadap PRD, skor kualitas, daftar test case, temuan bug + tombol 1-klik **"Kirim Bug ke Programmer"**.
- **Brain Editor (Otak AI):** Ubah system prompt tiap agent langsung di web atau pilih preset framework (**BMAD + MetaGPT Hybrid**, **Startup Lean MVP**, **Enterprise IEEE-830**).
- **Maskot 3D Interaktif (Three.js):** Maskot 3D prosedural ringan dengan animasi berpikir (thought bubbles + otak hologram berputar) dan efek selebrasi **"Bimsalabim!"** saat hasil selesai dibuat.
- **Multi-Provider LLM Gratis & Cepat:** Mendukung **GitHub Models** (`gpt-4o`, `DeepSeek-R1`, `Llama-3.3-70B`), **Google Gemini** (`gemini-2.5-flash`), dan **Groq Cloud** (`llama-3.3-70b-versatile`).
- **Mode Demo Tanpa API Key:** Bisa langsung dicoba end-to-end tanpa perlu memasukkan API key terlebih dahulu.

## Tech Stack

- **Framework:** Next.js 15 (App Router + Turbopack), React 19, TypeScript
- **Core Validator (Rust):** `rust-core/` — binary Rust zero-dependency untuk validasi sintaks Mermaid & static security scanner QA (otomatis dipakai via `src/lib/rustBridge.ts` jika di-build dengan `cargo build --release`, dengan fallback TypeScript)
- **Styling:** Tailwind CSS, Lucide Icons, Clean Light Studio UI
- **Visual & 3D:** Three.js (procedural 3D mascot), Mermaid.js (BPMN/ERD/Sequence/Use Case/DFD), React Markdown
- **Export:** JSZip (Download seluruh proyek dalam `.zip`)

## Cara Menjalankan Secara Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/depdan/agentcode.git
   cd agentcode
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Konfigurasi API Key (Opsional — bisa juga lewat menu Settings di web atau pakai Mode Demo):**
   ```bash
   cp .env.example .env.local
   ```
   Isi salah satu token di `.env.local`:
   - `GITHUB_TOKEN` — [GitHub Personal Access Token](https://github.com/settings/tokens)
   - `GEMINI_API_KEY` — [Google AI Studio](https://aistudio.google.com/apikey)
   - `GROQ_API_KEY` — [Groq Console](https://console.groq.com/keys)

4. **Jalankan development server:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

## Struktur Folder

```text
src/
├── app/
│   ├── api/
│   │   ├── analyst/route.ts    # Endpoint wawancara & generate PRD/Diagram
│   │   ├── stage/route.ts      # Endpoint UI/UX, Programmer, dan QA
│   │   └── env-status/route.ts # Cek status API key di .env.local
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx
│   └── page.tsx
├── brains/
│   ├── analyst.ts              # Otak Analis (BMAD + MetaGPT + IEEE-830)
│   ├── uiux.ts                 # Otak UI/UX Designer
│   ├── programmer.ts           # Otak Programmer
│   ├── qa.ts                   # Otak QA & Testing
│   └── registry.ts             # Registry pipeline 4 tahap
├── components/
│   ├── AgentRobot3D.tsx        # Maskot 3D Three.js + animasi berpikir & Bimsalabim
│   ├── BrainEditorModal.tsx    # Editor prompt & preset otak agent
│   ├── MermaidViewer.tsx       # Renderer diagram Mermaid + export SVG
│   ├── ProjectStudio.tsx       # Workspace utama split-screen
│   ├── SettingsModal.tsx       # Pengaturan provider LLM & Mode Demo
│   └── StudioCanvas.tsx        # Panel hasil PRD, Diagram, UI/UX, Code, QA
├── config/
│   └── providers.ts            # Konfigurasi GitHub Models, Gemini, Groq
└── lib/
    ├── llm.ts                  # Unified LLM client + fallback .env.local
    └── demoEngine.ts           # Engine Mode Demo tanpa API key
```

## Lisensi

MIT License — bebas dikembangkan dan dimodifikasi.
