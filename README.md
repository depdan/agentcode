<p align="center">
  <img src="./src/app/icon.svg" alt="ProjectInDong Mascot" width="88" />
</p>

<h1 align="center">ProjectInDong</h1>

<p align="center">
  <strong>Multi-Agent AI Web Studio dalam 1 Layar Interaktif</strong><br/>
  Ubah 1 prompt ide menjadi PRD, 5 Diagram Arsitektur (BPMN, ERD, Sequence, Use Case, DFD), Prototype UI/UX, Source Code + Live Preview, hingga Laporan QA secara bertahap atau otomatis.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Rust-Core_Validator-DEA584?style=flat-square&logo=rust&logoColor=black" alt="Rust Core" />
</p>

---

## Alur Kerja Pipeline (1 Layar Terpadu)

```mermaid
flowchart LR
  U["1 Prompt Ide"] --> A["1. Project Analyst<br/>PRD, BPMN, ERD, Sequence,<br/>Use Case, DFD, Risiko & Sprint"]
  A -->|"Pilih Gaya UI/UX & Skills"| D["2. UI/UX Designer<br/>Design Tokens & Live Prototype"]
  D -->|"Pilih Stack Ringan"| P["3. Programmer<br/>Source Code, Live App & ZIP"]
  P --> Q["4. QA & Testing<br/>Skor Audit, Test Cases & Bug Fix"]
  Q -. "1-Klik Perbaiki Bug" .-> P
```

## Fitur Utama

- **Antarmuka 1 Layar (iPhone Light Frosted Glass):** Mulai dari prompt bersih tanpa pindah halaman studio terpisah. Setiap tahap menampilkan hasil langsung di tempat beserta **kartu rekomendasi interaktif** tinggal klik untuk lanjut ke tahap berikutnya.
- **Animasi Maskot Hidup Berbeda Tiap Tugas:** Splash sambutan animasi + maskot tanpa kotak yang berubah ekspresi sesuai perintah:
  - `idle`: Melayang santai dan berkedip alami
  - `analyst`: Miring berpikir dengan gelembung pikiran di atas kepala
  - `uiux`: Goyang kreatif dengan orbit palet warna
  - `programmer`: Ketukan ritmis dengan simbol kode `</>`
  - `qa`: Garis laser scanner menyapu tubuh maskot
  - `done`: Lompatan selebrasi saat hasil siap
- **4 Agent Spesialis + Rekomendasi Klik-Langsung:**
  1. **Project Analyst:** Mendukung mode **Bertahap**, **Autopilot 4 Agent**, dan **Wawancara Analis** (hybrid **BMAD-METHOD + MetaGPT + IEEE-830**). Menghasilkan **PRD**, **5 Diagram Mermaid** (**BPMN Swimlane**, **ERD**, **Sequence**, **Use Case**, **DFD**) + export SVG, serta **Analisis Risiko & Estimasi Sprint**.
  2. **UI/UX Designer:** Pilihan **5 Gaya UI/UX**, **Target Layar**, integrasi **UI/UX Skills Manager & GitHub Skill Importer**, design tokens, dan **Live Prototype** interaktif di iframe.
  3. **Programmer:** Pilihan **Bahasa / Stack Ringan** (`HTML + Tailwind + Vanilla JS`, `PHP Native + Tailwind`, `Vue 3 CDN + Tailwind`, `Next.js + Tailwind`, `Python FastAPI + HTMX`, `Python AI LangChain/CrewAI`), **Live App Preview**, file explorer, dan **Download ZIP**.
  4. **QA & Testing:** Audit kode terhadap PRD, skor kualitas, test cases, temuan bug, dan tombol **1-Klik Perbaiki Bug Otomatis**.
- **Anti-Slop & UI/UX Pro Max Guardrails:** Tipografi `Space Grotesk` + `DM Sans`, aksesibilitas fokus keyboard & `prefers-reduced-motion`, serta aturan anti AI-slop tertanam langsung di otak UI/UX dan Programmer.
- **Brain Editor (Otak AI):** Ubah system prompt tiap agent langsung di browser atau pilih preset framework (**BMAD + MetaGPT Hybrid**, **Startup Lean MVP**, **Enterprise IEEE-830**).
- **Multi-Provider LLM Gratis + Mode Demo:** Mendukung **GitHub Models** (`gpt-4o`, `DeepSeek-R1`, `Llama-3.3-70B`), **Google Gemini** (`gemini-2.5-flash`), **Groq Cloud** (`llama-3.3-70b-versatile`), plus **Mode Demo** untuk langsung uji alur tanpa API key.
- **Rust Core Validator (`rust-core/`):** Binary Rust zero-dependency untuk validasi sintaks diagram Mermaid dan static security scanner QA (otomatis fallback ke TypeScript jika binary Rust belum di-compile).

## Skill & Tool Reference: Multi-Agent Website Development

| Role | Core Skills & Expertise | Essential Tools & Frameworks |
| :--- | :--- | :--- |
| **Project Analyst** | • Requirements engineering & user story mapping<br>• Multi-agent system (MAS) workflow architecture<br>• Feasibility & task decomposition | • Jira, Confluence<br>• Miro, Lucidchart<br>• Notion, Markdown docs |
| **UI/UX Designer** | • Multi-agent conversational UX & agent persona design<br>• Interactive wireframing & prototyping<br>• Design systems for AI-assisted interfaces | • Figma, FigJam<br>• Adobe XD, Sketch<br>• Tailwind CSS, UI libraries |
| **Programmer** | • Agentic workflow orchestration & prompt engineering<br>• API design, microservices & backend integration<br>• State management & agent communication protocols | • Python (LangChain, CrewAI, AutoGen)<br>• TypeScript, Node.js, React<br>• Git, Docker, REST/GraphQL APIs |
| **Testing/QA** | • Multi-agent behavioral validation & evaluation<br>• Automated test suite design (Unit, Integration, E2E)<br>• Prompt injection, hallucination & latency testing | • Jest, PyTest, Playwright<br>• Postman, k6 (Load Testing)<br>• LangSmith, Phoenix (Tracing) |

## Tech Stack

- **Web App:** Next.js 15 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS
- **Visual & Diagrams:** Animated SVG Mascot, Three.js, Mermaid.js (BPMN, ERD, Sequence, Use Case, DFD), React Markdown
- **Core Validator:** Rust (`rust-core/`, Rust 2021 std-only) + TypeScript fallback bridge (`src/lib/rustBridge.ts`)
- **Export:** JSZip (Download seluruh file proyek + PRD dalam `.zip`)

## Cara Menjalankan Secara Lokal

1. **Clone repository & install dependencies:**
   ```bash
   git clone https://github.com/depdan/agentcode.git
   cd agentcode
   npm install
   ```

2. **Konfigurasi API Key (Opsional, atau langsung gunakan Mode Demo di web):**
   ```bash
   cp .env.example .env.local
   ```
   Isi salah satu token gratis di `.env.local`:
   - `GITHUB_TOKEN` ([GitHub Personal Access Token](https://github.com/settings/tokens))
   - `GEMINI_API_KEY` ([Google AI Studio](https://aistudio.google.com/apikey))
   - `GROQ_API_KEY` ([Groq Console](https://console.groq.com/keys))

3. **Jalankan development server:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

4. **(Opsional) Compile Rust Core Validator:**
   ```bash
   cd rust-core
   cargo build --release
   ```

## Struktur Proyek

```text
├── rust-core/                  # Rust static security scanner & Mermaid validator
│   ├── Cargo.toml
│   └── src/main.rs
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── analyst/route.ts       # Endpoint wawancara & generate PRD + 5 diagram
    │   │   ├── stage/route.ts         # Endpoint UI/UX, Programmer, dan QA
    │   │   ├── skills/github/route.ts # GitHub UI/UX skill importer
    │   │   ├── validate/route.ts      # Rust/TS Mermaid & security scanner API
    │   │   └── env-status/route.ts    # Deteksi API key .env.local
    │   ├── globals.css
    │   ├── icon.svg
    │   ├── layout.tsx
    │   └── page.tsx
    ├── brains/
    │   ├── analyst.ts                 # Otak Analis (BMAD + MetaGPT + IEEE-830)
    │   ├── uiux.ts                    # Otak UI/UX (Anti-Slop + UI/UX Pro Max)
    │   ├── uiuxSkills.ts              # Built-in & custom UI/UX skills
    │   ├── programmer.ts              # Otak Programmer (multi-stack ringan)
    │   ├── qa.ts                      # Otak QA & Testing
    │   ├── roleSkills.ts              # Referensi Core Skills & Tools 4 role
    │   └── registry.ts                # Registry pipeline 4 agent
    ├── components/
    │   ├── MascotLogo.tsx             # Maskot hidup tanpa kotak (6 mood animasi)
    │   ├── WelcomeSplash.tsx          # Animasi sambutan awal iPhone Light Glass
    │   ├── ProjectStudio.tsx          # Workspace 1 layar terpadu + rekomendasi klik
    │   ├── MermaidViewer.tsx          # Renderer diagram Mermaid + export SVG
    │   ├── BrainEditorModal.tsx       # Editor system prompt & preset otak AI
    │   ├── UiuxSkillsModal.tsx        # Pengelola & importer UI/UX Skills GitHub
    │   └── SettingsModal.tsx          # Pengaturan LLM provider & Mode Demo
    ├── config/
    │   ├── providers.ts               # Konfigurasi GitHub Models, Gemini, Groq
    │   └── projectOptions.ts          # Pilihan stack ringan, gaya UI/UX, target layar
    └── lib/
        ├── llm.ts                     # Unified LLM client + fallback .env.local
        ├── demoEngine.ts              # Engine Mode Demo end-to-end
        └── rustBridge.ts              # Bridge eksekusi binary Rust + fallback TS
```

## Lisensi

MIT License. Bebas digunakan dan dikembangkan bersama tim.
