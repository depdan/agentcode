import type { ChatMessage } from '@/lib/llm';
import type { AnalystSpec } from '@/brains/analyst';
import type { PinterestReferenceItem, UiuxOutput } from '@/brains/uiux';
import type { ProgrammerOutput } from '@/brains/programmer';
import type { QaOutput } from '@/brains/qa';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function extractTopic(messages: ChatMessage[]): string {
  const firstUser = messages.find((m) => m.role === 'user')?.content || 'Aplikasi Web Bisnis';
  return firstUser.trim().slice(0, 60);
}

export async function runDemoInterview(messages: ChatMessage[]) {
  await delay(900);
  const userTurns = messages.filter((m) => m.role === 'user').length;
  const topic = extractTopic(messages);

  if (userTurns === 1) {
    return {
      content: `Menarik! Ide **"${topic}"** sudah saya tangkap. Untuk menyusun **PRD + BPMN + ERD**, jawab singkat 3 pertanyaan ini dulu:\n\n1. **Siapa saja role penggunanya?** (mis. *Admin & Customer*, atau *Admin, Kasir, Owner*)\n2. **Fitur paling wajib untuk versi 1 (MVP)?** (mis. *CRUD data, transaksi/order, laporan harian*)\n3. **Perlu alur approval atau notifikasi?** (mis. *Approval admin sebelum diproses*, *notif WhatsApp/Email*, atau *tanpa approval*)\n\n\`[KELENGKAPAN: 45%]\``,
      readiness: 45,
      readyForSpec: false,
    };
  }

  if (userTurns === 2) {
    return {
      content: `Sip, role & alur utamanya sudah jelas. 2 detail terakhir biar diagram **BPMN & ERD** makin akurat:\n\n1. **Bagaimana penanganan kasus batal / revisi?** (mis. *Bisa cancel sebelum status diproses*, atau *hanya Admin yang bisa ubah*)\n2. **Target tampilan & export data?** (mis. *Clean Light Dashboard desktop + mobile*, perlu *Export Excel/PDF*?)\n\n\`[KELENGKAPAN: 80%]\``,
      readiness: 80,
      readyForSpec: false,
    };
  }

  return {
    content: `Mantap! Semua 5 pilar requirement untuk **"${topic}"** sudah terkumpul lengkap:\n\n- **Aktor & RBAC:** Admin, Operator/Staff, dan Pelanggan/User.\n- **Alur Bisnis (BPMN):** Input permintaan → Validasi sistem → Approval/Proses → Notifikasi & Laporan.\n- **Edge Case:** Pembatalan terkontrol, validasi stok/kuota, dan audit log status.\n\nKlik tombol **"Generate PRD & BPMN"** di bawah untuk menghasilkan dokumen PRD + 5 diagram lengkap!\n\n\`[KELENGKAPAN: 95%]\`\n\`[READY_FOR_SPEC]\``,
    readiness: 95,
    readyForSpec: true,
  };
}

export async function runDemoSpec(messages: ChatMessage[]): Promise<AnalystSpec> {
  await delay(1200);
  const topic = extractTopic(messages);
  const title = topic.length > 35 ? `${topic.slice(0, 35)}...` : topic;

  return {
    project_title: title || 'Sistem Manajemen Operasional Web',
    summary: `Platform web terintegrasi untuk "${topic}" dengan manajemen role (RBAC), CRUD master data, alur transaksi tervalidasi, pelacakan status real-time, dashboard KPI, serta laporan siap export.`,
    features: [
      {
        id: 'FT-01',
        module: 'Autentikasi & RBAC',
        name: 'Login Multi-Role & Hak Akses',
        role: 'Admin, Staff, User',
        priority: 'Must-Have',
        description: `Autentikasi aman dan pembatasan menu/aksi otomatis sesuai role pada sistem ${title}.`,
        acceptance_criteria: [
          'Pengguna hanya dapat mengakses halaman sesuai role masing-masing.',
          'Password terenkripsi dan sesi login otomatis kedaluwarsa saat logout.',
        ],
      },
      {
        id: 'FT-02',
        module: 'Dashboard KPI',
        name: 'Ringkasan Operasional & Metrik Harian',
        role: 'Admin & Staff',
        priority: 'Must-Have',
        description: 'Menampilkan total transaksi aktif, antrean menunggu proses, selesai hari ini, serta filter periode cepat.',
        acceptance_criteria: [
          'Angka KPI terhitung real-time dari data transaksi terbaru.',
          'Tersedia filter status (Semua, Pending, Diproses, Selesai).',
        ],
      },
      {
        id: 'FT-03',
        module: 'Master Data',
        name: 'Kelola Katalog Layanan / Produk (CRUD)',
        role: 'Admin',
        priority: 'Must-Have',
        description: 'Tambah, ubah, nonaktifkan, dan cari data master layanan/produk beserta tarif dan ketersediaan.',
        acceptance_criteria: [
          'Validasi harga tidak boleh negatif dan nama layanan wajib diisi.',
          'Pencarian dan filter kategori bekerja instan tanpa reload halaman.',
        ],
      },
      {
        id: 'FT-04',
        module: 'Transaksi Inti',
        name: `Form Input & Kalkulasi Otomatis (${title})`,
        role: 'Staff & User',
        priority: 'Must-Have',
        description: 'Form pembuatan transaksi/order baru dengan pilihan layanan, hitung subtotal/total otomatis, dan nomor resi/kode unik.',
        acceptance_criteria: [
          'Total biaya dihitung otomatis setiap jumlah atau item berubah.',
          'Tombol submit terkunci saat proses simpan untuk mencegah double submit.',
        ],
      },
      {
        id: 'FT-05',
        module: 'Workflow & Approval',
        name: 'Antrean Proses & Approval Status',
        role: 'Admin & Staff',
        priority: 'Must-Have',
        description: 'Kelola perubahan status bertahap (Pending -> Diproses -> Selesai / Dibatalkan) beserta alasan pembatalan.',
        acceptance_criteria: [
          'Setiap perubahan status tercatat di riwayat (status_logs) lengkap dengan waktu & aktor.',
          'Pembatalan setelah status Diproses memerlukan persetujuan Admin.',
        ],
      },
      {
        id: 'FT-06',
        module: 'Pelacakan',
        name: 'Lacak Progres & Riwayat Transaksi',
        role: 'Pelanggan / User',
        priority: 'Must-Have',
        description: 'Pencarian berdasarkan kode transaksi untuk melihat timeline status secara transparan.',
        acceptance_criteria: [
          'Pelanggan hanya dapat melihat data miliknya sendiri atau lewat kode pelacakan valid.',
          'Menampilkan empty state informatif jika kode tidak ditemukan.',
        ],
      },
      {
        id: 'FT-07',
        module: 'Laporan & Export',
        name: 'Rekap Pendapatan & Export CSV/PDF',
        role: 'Admin',
        priority: 'Should-Have',
        description: 'Ringkasan laporan harian/bulanan dengan filter tanggal dan tombol unduh CSV/cetak struk.',
        acceptance_criteria: [
          'File CSV/laporan memuat kolom kode, tanggal, pelanggan, layanan, status, dan total.',
          'Total ringkasan cocok dengan seluruh baris transaksi terfilter.',
        ],
      },
      {
        id: 'FT-08',
        module: 'Pengaturan',
        name: 'Manajemen Pengguna & Audit Log',
        role: 'Admin',
        priority: 'Should-Have',
        description: 'Tambah akun staff, atur role akses, dan pantau log aktivitas penting sistem.',
        acceptance_criteria: [
          'Admin dapat mengaktifkan/menonaktifkan akun staff tanpa menghapus data historis.',
          'Audit log mencatat aksi buat, ubah status, dan hapus data.',
        ],
      },
    ],
    prd_markdown: `## 1. Latar Belakang & Tujuan
Membangun aplikasi web **${title}** secara utuh untuk menggantikan pencatatan manual menjadi alur digital yang cepat, transparan, responsif, dan mudah diaudit.

## 2. Matriks Aktor & Hak Akses (RBAC)
| Role | Hak Akses Utama | Batasan |
| :--- | :--- | :--- |
| **Admin** | Kelola master data, user, approval, & laporan penuh | Wajib login & tercatat di audit log |
| **Staff / Operator** | Input transaksi harian, update status progres | Tidak bisa hapus data historis |
| **Pelanggan / User** | Buat permintaan/order & lacak status real-time | Hanya melihat data miliknya sendiri |

## 3. Functional Requirements
- **FR-01:** Autentikasi & manajemen hak akses berbasis role (Admin, Staff, Pelanggan).
- **FR-02:** Dashboard ringkasan KPI real-time, filter status, dan pencarian cepat.
- **FR-03:** CRUD Master Data layanan/produk dengan validasi harga positif.
- **FR-04:** Form input transaksi/order dengan kalkulasi subtotal & total otomatis.
- **FR-05:** Manajemen workflow status bertahap (Pending -> Diproses -> Selesai / Dibatalkan).
- **FR-06:** Pelacakan status real-time via kode transaksi dan riwayat pengguna.
- **FR-07:** Rekap laporan berdasarkan rentang tanggal + export CSV/cetak struk.
- **FR-08:** Manajemen akun pengguna & pencatatan audit log status.

## 4. Non-Functional Requirements
- Responsif di desktop (1280px+) dan mobile (375px+) tanpa horizontal overflow.
- Aksesibilitas standar WCAG 2.1 AA (kontras teks >= 4.5:1, label form semantik).
- Proteksi input dari XSS (HTML escaping) dan validasi sisi klien maupun server.

## 5. Edge Cases & Validasi Bisnis
- Mencegah *double submit* dengan tombol disable saat proses berlangsung.
- Pembatalan hanya diizinkan saat status masih **Pending**; setelah **Diproses** wajib persetujuan Admin.
- Nominal/jumlah wajib > 0 dan input kosong ditolak dengan pesan error yang jelas.`,
    diagrams: {
      bpmn_mermaid: `flowchart LR
  subgraph User["Swimlane: Pelanggan / User"]
    S(["Mulai"]) --> A["Isi Form Permintaan"]
    A --> B["Kirim Order"]
    G["Terima Notifikasi Selesai"] --> E(["Selesai"])
  end
  subgraph System["Swimlane: Sistem Aplikasi"]
    B --> C{"Data Valid?"}
    C -- "Tidak" --> A
    C -- "Ya" --> D["Simpan Status Pending"]
    F["Update Status Selesai"] --> G
  end
  subgraph Admin["Swimlane: Admin / Staff"]
    D --> H{"Approve Order?"}
    H -- "Tolak" --> I["Catat Alasan Batal"]
    H -- "Setuju" --> J["Proses Layanan"]
    J --> F
  end`,
      erd_mermaid: `erDiagram
  USERS ||--o{ ORDERS : "membuat"
  ORDERS ||--|{ ORDER_ITEMS : "memiliki"
  SERVICES ||--o{ ORDER_ITEMS : "dipilih_dalam"
  ORDERS ||--o{ STATUS_LOGS : "mencatat"

  USERS {
    int id PK
    string name
    string email
    string role
  }
  SERVICES {
    int id PK
    string title
    decimal price
    boolean active
  }
  ORDERS {
    int id PK
    int user_id FK
    string code
    string status
    decimal total_amount
    datetime created_at
  }
  ORDER_ITEMS {
    int id PK
    int order_id FK
    int service_id FK
    int qty
    decimal subtotal
  }
  STATUS_LOGS {
    int id PK
    int order_id FK
    string status
    string note
    datetime changed_at
  }`,
      sequence_mermaid: `sequenceDiagram
  actor U as User
  participant FE as Web App
  participant API as Backend API
  participant DB as Database
  actor A as Admin

  U->>FE: Submit Form Order
  FE->>API: POST /api/orders
  API->>DB: Insert Order (Pending)
  DB-->>API: Order ID #101
  API-->>FE: 201 Created
  A->>FE: Klik Approve & Proses
  FE->>API: PATCH /api/orders/101
  API->>DB: Update Status + Log
  API-->>U: Notifikasi Status Terbaru`,
      usecase_mermaid: `flowchart LR
  User(["Pelanggan"])
  Staff(["Staff / Operator"])
  Admin(["Admin"])

  subgraph Sistem["Sistem ${title.replace(/"/g, '')}"]
    UC1("Login & Profil")
    UC2("Lihat Dashboard KPI")
    UC3("Buat Permintaan / Transaksi")
    UC4("Lacak Status Real-Time")
    UC5("Proses & Update Status")
    UC6("Approval & Pembatalan")
    UC7("Kelola Master Data CRUD")
    UC8("Rekap Laporan & Export CSV")
  end

  User --> UC1
  User --> UC3
  User --> UC4
  Staff --> UC1
  Staff --> UC2
  Staff --> UC3
  Staff --> UC5
  Admin --> UC1
  Admin --> UC2
  Admin --> UC6
  Admin --> UC7
  Admin --> UC8`,
      activity_mermaid: `flowchart TD
  Start(("Mulai")) --> A1["User Login ke Sistem"]
  A1 --> A2["Buka Form Transaksi Baru"]
  A2 --> A3["Isi Data & Hitung Total Otomatis"]
  A3 --> D1{"Data & Nominal Valid?"}
  D1 -- "Tidak" --> E1["Tampilkan Pesan Error Validasi"]
  E1 --> A3
  D1 -- "Ya" --> A4["Simpan Status Pending & Buat Kode"]
  A4 --> A5["Admin / Staff Review Antrean"]
  A5 --> D2{"Disetujui untuk Diproses?"}
  D2 -- "Tolak / Batal" --> A6["Catat Alasan Batal di Audit Log"]
  A6 --> End(("Selesai"))
  D2 -- "Setuju" --> A7["Proses Layanan & Update Status"]
  A7 --> A8["Status Selesai & Kirim Notifikasi"]
  A8 --> A9["Masuk Rekap Laporan & Export"]
  A9 --> End`,
      navigation_mermaid: `flowchart TD
  Home["Halaman Utama / Login"] --> Auth{"Cek Role RBAC"}
  Auth -- "Pelanggan" --> U1["Portal Pelanggan"]
  U1 --> U2["Form Order / Permintaan Baru"]
  U1 --> U3["Pelacakan Status via Kode"]
  Auth -- "Staff" --> S1["Dashboard Operasional"]
  S1 --> S2["Form Transaksi Harian"]
  S1 --> S3["Antrean & Update Progres"]
  Auth -- "Admin" --> AD1["Dashboard KPI & Analitik"]
  AD1 --> AD2["Kelola Master Data (CRUD)"]
  AD1 --> AD3["Antrean & Approval"]
  AD1 --> AD4["Laporan & Export CSV"]
  AD1 --> AD5["Manajemen User & Audit Log"]`,
      dfd_mermaid: `flowchart LR
  ExtU["Entitas: User"] -->|"Data Order"| P1(("1.0 Kelola Order"))
  P1 -->|"Simpan Transaksi"| DS1[("D1: Tabel Orders")]
  ExtA["Entitas: Admin"] -->|"Keputusan Approval"| P2(("2.0 Proses & Validasi"))
  DS1 -->|"Baca Order Pending"| P2
  P2 -->|"Update Status"| DS1
  DS1 -->|"Rekap Data"| P3(("3.0 Pelaporan"))
  P3 -->|"Laporan KPI"| ExtA`,
    },
    risks: [
      {
        risk: 'Double submit saat koneksi user lambat',
        impact: 'High',
        mitigation: 'Gunakan idempotency key & disable tombol submit selama request berlangsung.',
      },
      {
        risk: 'Salah ubah status oleh role tidak berwenang',
        impact: 'Medium',
        mitigation: 'Terapkan middleware RBAC di backend + simpan audit trail di tabel status_logs.',
      },
      {
        risk: 'Performa tabel melambat saat data transaksi ribuan',
        impact: 'Low',
        mitigation: 'Tambahkan pagination server-side dan index pada kolom status & created_at.',
      },
    ],
    sprint_plan: [
      {
        sprint: 'Sprint 1',
        focus: 'Fondasi, Auth & Master Data',
        deliverables: ['Setup database & ERD', 'Login RBAC', 'CRUD Master Layanan'],
        estimate_days: 4,
      },
      {
        sprint: 'Sprint 2',
        focus: 'Core Workflow & Transaksi',
        deliverables: ['Form Order + Validasi', 'Alur Approval Admin', 'Tracking Status'],
        estimate_days: 5,
      },
      {
        sprint: 'Sprint 3',
        focus: 'Dashboard, Export & QA',
        deliverables: ['Dashboard KPI', 'Export CSV/PDF', 'UAT & Bug Fixing'],
        estimate_days: 3,
      },
    ],
    uiux_handoff: {
      design_direction: 'Clean Light Minimalist (Putih bersih, border halus slate-200, aksen Biru #2563EB & Emerald #10B981, kontras WCAG AA).',
      pages: [
        { name: 'Dashboard Ringkasan', role: 'Admin & Staff', purpose: 'Pantau KPI harian, antrean aktif, dan akses cepat modul', key_components: ['KPI Cards', 'Filter Status', 'Tabel Transaksi Terbaru'] },
        { name: 'Form Transaksi Baru', role: 'Staff & User', purpose: 'Input order/permintaan baru dengan kalkulasi otomatis & validasi', key_components: ['Form Input', 'Kalkulasi Subtotal', 'Submit CTA'] },
        { name: 'Antrean & Approval', role: 'Admin & Staff', purpose: 'Proses layanan, ubah status bertahap, dan approval pembatalan', key_components: ['Daftar Antrean', 'Tombol Update Status', 'Modal Konfirmasi'] },
        { name: 'Master Data Layanan', role: 'Admin', purpose: 'Kelola katalog produk/layanan beserta harga dan status aktif', key_components: ['Search & Filter', 'Tabel CRUD', 'Modal Tambah/Edit'] },
        { name: 'Pelacakan Status', role: 'Pelanggan / User', purpose: 'Lacak progres transaksi secara real-time berdasarkan kode', key_components: ['Pencarian Kode', 'Stepper Progres', 'Detail Riwayat'] },
        { name: 'Laporan & Export', role: 'Admin', purpose: 'Rekap omzet/aktivitas per periode dan unduh laporan CSV', key_components: ['Filter Tanggal', 'Ringkasan Total', 'Tombol Export CSV'] },
      ],
      user_flows: [
        'Login -> Dashboard Ringkasan -> Form Transaksi Baru -> Antrean & Approval -> Status Selesai -> Laporan & Export',
        'Pelanggan -> Pelacakan Status -> Masukkan Kode -> Lihat Timeline Progres',
      ],
    },
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function runDemoStage(
  stage: 'uiux' | 'programmer' | 'qa',
  options?: {
    analystSpec?: AnalystSpec | null;
    pinterestRefs?: PinterestReferenceItem[];
    appliedSkills?: string[];
  }
): Promise<UiuxOutput | ProgrammerOutput | QaOutput> {
  await delay(1100);

  if (stage === 'uiux') {
    const spec = options?.analystSpec;
    const projectTitle = spec?.project_title || 'Aplikasi Operasional Web';
    const analystPages =
      spec?.uiux_handoff?.pages && spec.uiux_handoff.pages.length > 0
        ? spec.uiux_handoff.pages
        : [
            { name: 'Dashboard Ringkasan', role: 'Admin & Staff', purpose: 'Pantau KPI harian, antrean aktif, dan akses cepat modul', key_components: ['KPI Cards', 'Filter Status', 'Tabel Transaksi'] },
            { name: 'Form Transaksi Baru', role: 'Staff & User', purpose: 'Input permintaan baru dengan kalkulasi otomatis & validasi', key_components: ['Form Input', 'Kalkulasi Subtotal', 'Submit CTA'] },
            { name: 'Antrean & Approval', role: 'Admin & Staff', purpose: 'Proses layanan, ubah status bertahap, dan approval', key_components: ['Daftar Antrean', 'Tombol Update Status', 'Audit Log'] },
            { name: 'Master Data Layanan', role: 'Admin', purpose: 'Kelola katalog layanan/produk beserta harga', key_components: ['Search', 'Tabel CRUD', 'Tambah Item'] },
            { name: 'Pelacakan Status', role: 'Pelanggan / User', purpose: 'Lacak progres transaksi secara real-time via kode', key_components: ['Cari Kode', 'Stepper Progres'] },
            { name: 'Laporan & Export', role: 'Admin', purpose: 'Rekap total aktivitas & unduh CSV', key_components: ['Ringkasan Total', 'Export CSV'] },
          ];

    const analystFeatures = spec?.features || [];
    const detectScreenKind = (name: string): 'dashboard' | 'form' | 'queue' | 'master' | 'track' | 'report' => {
      const l = name.toLowerCase();
      if (l.includes('form') || l.includes('transaksi') || l.includes('booking') || l.includes('order') || l.includes('input') || l.includes('kasir')) return 'form';
      if (l.includes('antrean') || l.includes('approval') || l.includes('proses') || l.includes('workflow')) return 'queue';
      if (l.includes('master') || l.includes('katalog') || l.includes('layanan') || l.includes('dokter') || l.includes('produk')) return 'master';
      if (l.includes('lacak') || l.includes('track') || l.includes('status') || l.includes('riwayat')) return 'track';
      if (l.includes('laporan') || l.includes('report') || l.includes('export') || l.includes('rekap')) return 'report';
      return 'dashboard';
    };

    const matchFeatureToPage = (ftText: string, fallbackIdx: number) => {
      const l = ftText.toLowerCase();
      const found = analystPages.find((p) => {
        const toks = p.name.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 4);
        return toks.some((tok) => l.includes(tok));
      });
      return found ? found.name : analystPages[fallbackIdx % analystPages.length].name;
    };

    const featureCoverage = analystFeatures.map((ft, idx) => ({
      feature_id: ft.id,
      feature_name: ft.name,
      screen_name: matchFeatureToPage(`${ft.module} ${ft.name} ${ft.description}`, idx),
      status: 'Tercakup' as const,
    }));

    const rawFlows =
      spec?.uiux_handoff?.user_flows && spec.uiux_handoff.user_flows.length > 0
        ? spec.uiux_handoff.user_flows
        : ['Login -> Dashboard Ringkasan -> Form Transaksi Baru -> Antrean & Approval -> Status Selesai -> Laporan & Export'];

    const flowSteps = rawFlows
      .flatMap((f) => f.split(/\s*(?:->|→)\s*/))
      .map((s) => s.trim())
      .filter(Boolean);

    const flowMapping = flowSteps.slice(0, 6).map((step, idx) => {
      const matchedName = matchFeatureToPage(step, idx);
      const targetPage = analystPages.find((p) => p.name === matchedName) || analystPages[idx % analystPages.length];
      return {
        analyst_step: step,
        screen_name: targetPage.name,
        ui_action: targetPage.key_components?.[0] || `Interaksi pada ${targetPage.name}`,
      };
    });

    const screens = analystPages.map((p) => ({
      name: p.name,
      role: p.role,
      description: p.purpose,
      wireframe_notes: `Role: ${p.role} | Komponen: ${(p.key_components || []).join(' -> ')}`,
      feature_ids: featureCoverage.filter((fc) => fc.screen_name === p.name).map((fc) => fc.feature_id),
    }));

    const pagesConfig = analystPages.map((p, idx) => ({
      idx,
      name: p.name,
      role: p.role,
      purpose: p.purpose,
      kind: detectScreenKind(p.name),
      components: p.key_components || [],
      features: featureCoverage
        .filter((fc) => fc.screen_name === p.name)
        .map((fc) => `${fc.feature_id}: ${fc.feature_name}`),
    }));

    const safePagesJson = JSON.stringify(pagesConfig).replace(/</g, '\\u003c');
    const safeFlowsJson = JSON.stringify(flowSteps.slice(0, 6)).replace(/</g, '\\u003c');
    const safeTitle = escapeHtml(projectTitle);

    const previewHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-900 font-sans">
  <div class="min-h-screen flex flex-col md:flex-row">
    <!-- Sidebar Navigasi 1:1 Struktur Navigasi Analis -->
    <aside class="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white p-4 flex flex-col gap-4">
      <div>
        <span class="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">1:1 Alur Analis</span>
        <h1 class="mt-1.5 text-sm font-bold text-slate-900 leading-snug">${safeTitle}</h1>
      </div>
      <div>
        <label class="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Simulasi Role (RBAC)</label>
        <select id="roleSelect" onchange="setRole(this.value)" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none">
          <option value="all">Semua Role (Admin / Staff / User)</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff / Operator</option>
          <option value="user">Pelanggan / User</option>
        </select>
      </div>
      <nav id="navList" class="space-y-1 flex-1"></nav>
      <div class="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-[11px] text-slate-500">
        Semua data antar-tab saling terhubung secara live (CRUD, Approval, Tracking &amp; Export CSV).
      </div>
    </aside>

    <!-- Main Interactive Workspace -->
    <main class="flex-1 p-4 md:p-6 space-y-4 min-w-0">
      <div id="flowBanner" class="rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 flex flex-wrap items-center gap-1.5 text-xs"></div>
      <div id="screenContainer" class="space-y-4"></div>
    </main>
  </div>
  <div id="toast" class="hidden fixed bottom-4 right-4 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"></div>

  <script>
    const PAGES = ${safePagesJson};
    const FLOWS = ${safeFlowsJson};
    let activeIdx = 0;
    let activeRole = 'all';
    let statusFilter = 'Semua';
    let masterSearch = '';
    let trackQuery = '#TRX-101';

    let services = [
      { id: 1, name: 'Layanan Reguler Standar', price: 35000, active: true },
      { id: 2, name: 'Layanan Express Prioritas', price: 65000, active: true },
      { id: 3, name: 'Paket Lengkap Premium', price: 120000, active: true }
    ];

    let items = [
      { code: '#TRX-101', customer: 'Budi Santoso', service: 'Layanan Express Prioritas', qty: 2, total: 130000, status: 'Pending', time: '09:15' },
      { code: '#TRX-102', customer: 'Siti Rahma', service: 'Paket Lengkap Premium', qty: 1, total: 120000, status: 'Diproses', time: '09:40' },
      { code: '#TRX-103', customer: 'Andi Wijaya', service: 'Layanan Reguler Standar', qty: 3, total: 105000, status: 'Selesai', time: '10:05' }
    ];

    let auditLogs = [
      '09:15 · #TRX-101 dibuat (Status: Pending)',
      '09:42 · #TRX-102 disetujui & masuk Diproses',
      '10:20 · #TRX-103 ditandai Selesai'
    ];

    function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
    function rp(n){return 'Rp ' + Number(n || 0).toLocaleString('id-ID');}
    function showToast(msg){
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('hidden');
      clearTimeout(window._tt);
      window._tt = setTimeout(() => t.classList.add('hidden'), 2600);
    }

    function roleMatches(pageRole) {
      if (activeRole === 'all') return true;
      const r = (pageRole || '').toLowerCase();
      if (r.includes('semua')) return true;
      if (activeRole === 'user') return r.includes('user') || r.includes('pelanggan') || r.includes('pasien') || r.includes('customer');
      return r.includes(activeRole);
    }

    function setRole(role) {
      activeRole = role;
      const visible = PAGES.filter(p => roleMatches(p.role));
      if (visible.length && !visible.some(p => p.idx === activeIdx)) {
        activeIdx = visible[0].idx;
      }
      renderAll();
    }

    function selectTab(idx) {
      activeIdx = idx;
      renderAll();
    }

    function badgeClass(status) {
      if (status === 'Selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      if (status === 'Diproses') return 'bg-blue-50 text-blue-700 border-blue-200';
      if (status === 'Dibatalkan') return 'bg-rose-50 text-rose-700 border-rose-200';
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }

    function renderNav() {
      const visible = PAGES.filter(p => roleMatches(p.role));
      document.getElementById('navList').innerHTML = visible.map(p => \`
        <button onclick="selectTab(\${p.idx})" class="w-full text-left rounded-xl px-3 py-2.5 text-xs font-semibold transition flex items-center justify-between gap-2 \${p.idx === activeIdx ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100'}">
          <span class="truncate">\${esc(p.name)}</span>
          \${p.features.length ? \`<span class="rounded-md px-1.5 py-0.5 text-[10px] \${p.idx === activeIdx ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'}">\${p.features.length}</span>\` : ''}
        </button>
      \`).join('');
    }

    function renderFlowBanner() {
      document.getElementById('flowBanner').innerHTML =
        '<span class="text-[10px] font-bold uppercase tracking-wider text-blue-700 mr-1">Alur Analis:</span>' +
        FLOWS.map((f, i) => \`<span class="inline-flex items-center gap-1 font-medium text-slate-700"><span class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">\${i + 1}</span>\${esc(f)}\${i < FLOWS.length - 1 ? '<span class="text-slate-300 mx-0.5">→</span>' : ''}</span>\`).join('');
    }

    function updateStatus(code, nextStatus) {
      items = items.map(it => it.code === code ? { ...it, status: nextStatus } : it);
      auditLogs.unshift(new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}) + ' · ' + code + ' diubah ke ' + nextStatus);
      showToast(code + ' berhasil diubah ke status ' + nextStatus);
      renderScreen();
    }

    function handleCreateTx(e) {
      e.preventDefault();
      const cust = document.getElementById('txCustomer').value.trim();
      const svcId = Number(document.getElementById('txService').value);
      const qty = Math.max(1, Number(document.getElementById('txQty').value || 1));
      const svc = services.find(s => s.id === svcId) || services[0];
      if (!cust || !svc) return;
      const code = '#TRX-' + (101 + items.length);
      items.unshift({
        code,
        customer: cust,
        service: svc.name,
        qty,
        total: svc.price * qty,
        status: 'Pending',
        time: new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})
      });
      trackQuery = code;
      auditLogs.unshift(new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}) + ' · ' + code + ' dibuat oleh ' + cust);
      showToast('Transaksi ' + code + ' tersimpan! Cek di Dashboard / Antrean / Pelacakan.');
      e.target.reset();
      updateCalc();
      renderScreen();
    }

    function updateCalc() {
      const sel = document.getElementById('txService');
      const qtyEl = document.getElementById('txQty');
      const out = document.getElementById('txTotalPreview');
      if (!sel || !qtyEl || !out) return;
      const svc = services.find(s => s.id === Number(sel.value)) || services[0];
      const qty = Math.max(1, Number(qtyEl.value || 1));
      out.textContent = rp((svc ? svc.price : 0) * qty);
    }

    function handleAddMaster(e) {
      e.preventDefault();
      const name = document.getElementById('mName').value.trim();
      const price = Number(document.getElementById('mPrice').value || 0);
      if (!name || price <= 0) { showToast('Nama wajib diisi dan harga harus > 0'); return; }
      services.unshift({ id: Date.now(), name, price, active: true });
      auditLogs.unshift(new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}) + ' · Master data "' + name + '" ditambahkan');
      showToast('Master data "' + name + '" ditambahkan!');
      renderScreen();
    }

    function toggleMaster(id) {
      services = services.map(s => s.id === id ? { ...s, active: !s.active } : s);
      showToast('Status layanan diperbarui');
      renderScreen();
    }

    function exportCsv() {
      const rows = [['Kode','Pelanggan','Layanan','Qty','Total','Status']].concat(
        items.map(i => [i.code, i.customer, i.service, i.qty, i.total, i.status])
      );
      const csv = rows.map(r => r.join(',')).join('\\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'laporan-transaksi.csv';
      a.click();
      showToast('Laporan CSV berhasil diunduh!');
    }

    function renderScreen() {
      const p = PAGES.find(x => x.idx === activeIdx) || PAGES[0];
      const headerHtml = \`
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span class="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">Role: \${esc(p.role)}</span>
              <h2 class="mt-1 text-base font-bold text-slate-900">\${esc(p.name)}</h2>
              <p class="text-xs text-slate-500">\${esc(p.purpose)}</p>
            </div>
            <div class="flex flex-wrap gap-1">\${p.components.map(c => \`<span class="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">\${esc(c)}</span>\`).join('')}</div>
          </div>
          \${p.features.length ? \`<div class="mt-3 border-t border-slate-100 pt-2.5 flex flex-wrap items-center gap-1.5"><span class="text-[10px] font-semibold uppercase text-slate-400">Fitur Analis:</span>\${p.features.map(f => \`<span class="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">\${esc(f)}</span>\`).join('')}</div>\` : ''}
        </div>
      \`;

      let bodyHtml = '';
      if (p.kind === 'dashboard') {
        const pending = items.filter(i => i.status === 'Pending').length;
        const done = items.filter(i => i.status === 'Selesai').length;
        const omzet = items.filter(i => i.status !== 'Dibatalkan').reduce((s, i) => s + i.total, 0);
        const filtered = statusFilter === 'Semua' ? items : items.filter(i => i.status === statusFilter);
        bodyHtml = \`
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="rounded-2xl border border-slate-200 bg-white p-4"><div class="text-[11px] text-slate-500">Total Transaksi</div><div class="mt-1 text-2xl font-bold tabular-nums">\${items.length}</div></div>
            <div class="rounded-2xl border border-slate-200 bg-white p-4"><div class="text-[11px] text-slate-500">Pending</div><div class="mt-1 text-2xl font-bold text-amber-600 tabular-nums">\${pending}</div></div>
            <div class="rounded-2xl border border-slate-200 bg-white p-4"><div class="text-[11px] text-slate-500">Selesai</div><div class="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">\${done}</div></div>
            <div class="rounded-2xl border border-slate-200 bg-white p-4"><div class="text-[11px] text-slate-500">Estimasi Omzet</div><div class="mt-1 text-lg font-bold text-blue-600 tabular-nums">\${rp(omzet)}</div></div>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <span class="text-xs font-bold text-slate-800">Transaksi Terbaru</span>
              <div class="flex flex-wrap gap-1">\${['Semua','Pending','Diproses','Selesai'].map(st => \`<button onclick="statusFilter='\${st}';renderScreen()" class="rounded-lg px-2.5 py-1 text-[11px] font-semibold \${statusFilter===st?'bg-slate-900 text-white':'bg-slate-100 text-slate-600 hover:bg-slate-200'}">\${st}</button>\`).join('')}</div>
            </div>
            <div class="overflow-x-auto"><table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="p-3">Kode</th><th class="p-3">Pelanggan</th><th class="p-3">Layanan</th><th class="p-3">Total</th><th class="p-3">Status</th></tr></thead><tbody class="divide-y divide-slate-100">\${filtered.map(i => \`<tr><td class="p-3 font-mono font-semibold">\${esc(i.code)}</td><td class="p-3 font-medium">\${esc(i.customer)}</td><td class="p-3">\${esc(i.service)}</td><td class="p-3 tabular-nums font-semibold">\${rp(i.total)}</td><td class="p-3"><span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold \${badgeClass(i.status)}">\${esc(i.status)}</span></td></tr>\`).join('')}</tbody></table></div>
          </div>
        \`;
      } else if (p.kind === 'form') {
        const activeSvcs = services.filter(s => s.active);
        bodyHtml = \`
          <form onsubmit="handleCreateTx(event)" class="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div class="grid sm:grid-cols-3 gap-3">
              <div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Nama Pelanggan *</label><input id="txCustomer" required placeholder="Contoh: Rina Kartika" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"/></div>
              <div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Pilih Layanan *</label><select id="txService" onchange="updateCalc()" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none">\${activeSvcs.map(s => \`<option value="\${s.id}">\${esc(s.name)} (\${rp(s.price)})</option>\`).join('')}</select></div>
              <div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Jumlah / Qty *</label><input id="txQty" type="number" min="1" value="1" oninput="updateCalc()" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"/></div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
              <div><div class="text-[11px] text-slate-500">Total Otomatis</div><div id="txTotalPreview" class="text-lg font-bold text-blue-600 tabular-nums">\${rp(activeSvcs[0]?.price || 0)}</div></div>
              <button type="submit" class="min-h-[42px] rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition">+ Simpan Transaksi &amp; Buat Kode</button>
            </div>
          </form>
        \`;
      } else if (p.kind === 'queue') {
        bodyHtml = \`
          <div class="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
            <table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="p-3">Kode</th><th class="p-3">Pelanggan</th><th class="p-3">Layanan</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi Alur BPMN</th></tr></thead>
            <tbody class="divide-y divide-slate-100">\${items.map(i => \`<tr>
              <td class="p-3 font-mono font-semibold">\${esc(i.code)}</td>
              <td class="p-3 font-medium">\${esc(i.customer)}</td>
              <td class="p-3">\${esc(i.service)}</td>
              <td class="p-3"><span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold \${badgeClass(i.status)}">\${esc(i.status)}</span></td>
              <td class="p-3 text-right space-x-1.5 whitespace-nowrap">
                \${i.status === 'Pending' ? \`<button onclick="updateStatus('\${i.code}','Diproses')" class="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700">Approve &amp; Proses</button><button onclick="updateStatus('\${i.code}','Dibatalkan')" class="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700">Batal</button>\` : ''}
                \${i.status === 'Diproses' ? \`<button onclick="updateStatus('\${i.code}','Selesai')" class="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700">Tandai Selesai</button>\` : ''}
                \${i.status === 'Selesai' || i.status === 'Dibatalkan' ? '<span class="text-slate-400">Final</span>' : ''}
              </td>
            </tr>\`).join('')}</tbody></table>
          </div>
        \`;
      } else if (p.kind === 'master') {
        const list = services.filter(s => s.name.toLowerCase().includes(masterSearch.toLowerCase()));
        bodyHtml = \`
          <form onsubmit="handleAddMaster(event)" class="rounded-2xl border border-slate-200 bg-white p-4 grid sm:grid-cols-3 gap-2.5">
            <input id="mName" required placeholder="Nama Layanan / Master Data Baru" class="rounded-xl border border-slate-200 px-3 py-2 text-xs"/>
            <input id="mPrice" type="number" min="1" required placeholder="Tarif / Harga (Rp)" class="rounded-xl border border-slate-200 px-3 py-2 text-xs"/>
            <button type="submit" class="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">+ Tambah Master Data</button>
          </form>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <input value="\${esc(masterSearch)}" oninput="masterSearch=this.value;renderScreen()" placeholder="Cari layanan..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"/>
            <div class="divide-y divide-slate-100">\${list.map(s => \`<div class="py-2.5 flex items-center justify-between gap-2 text-xs"><div><div class="font-semibold text-slate-900">\${esc(s.name)}</div><div class="text-slate-500 tabular-nums">\${rp(s.price)}</div></div><button onclick="toggleMaster(\${s.id})" class="rounded-lg border px-2.5 py-1 text-[11px] font-semibold \${s.active?'border-emerald-200 bg-emerald-50 text-emerald-700':'border-slate-200 bg-slate-100 text-slate-500'}">\${s.active?'Aktif':'Nonaktif'}</button></div>\`).join('')}</div>
          </div>
        \`;
      } else if (p.kind === 'track') {
        const found = items.find(i => i.code.toLowerCase() === trackQuery.trim().toLowerCase());
        const stepOrder = ['Pending','Diproses','Selesai'];
        const curStep = found ? stepOrder.indexOf(found.status) : -1;
        bodyHtml = \`
          <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div class="flex gap-2">
              <input value="\${esc(trackQuery)}" oninput="trackQuery=this.value;renderScreen()" placeholder="Masukkan kode transaksi (contoh: #TRX-101)" class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"/>
            </div>
            \${found ? \`
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div class="flex flex-wrap justify-between gap-2 text-xs"><div><span class="font-mono font-bold text-slate-900">\${esc(found.code)}</span> · \${esc(found.customer)}</div><span class="rounded-full border px-2.5 py-0.5 font-semibold \${badgeClass(found.status)}">\${esc(found.status)}</span></div>
                <div class="grid grid-cols-3 gap-2 pt-1">\${stepOrder.map((st, idx) => \`<div class="rounded-xl border p-2.5 text-center text-xs font-semibold \${curStep >= idx ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-400'}">\${idx+1}. \${st}</div>\`).join('')}</div>
              </div>
            \` : '<div class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">Kode tidak ditemukan. Coba masukkan <strong>#TRX-101</strong>, <strong>#TRX-102</strong>, atau kode yang baru Anda buat di Form Transaksi.</div>'}
          </div>
        \`;
      } else {
        const totalAll = items.filter(i => i.status !== 'Dibatalkan').reduce((s, i) => s + i.total, 0);
        bodyHtml = \`
          <div class="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3">
            <div><div class="text-xs text-slate-500">Total Rekap Transaksi Valid (\${items.length} data)</div><div class="mt-1 text-2xl font-bold text-slate-900 tabular-nums">\${rp(totalAll)}</div></div>
            <button onclick="exportCsv()" class="min-h-[42px] rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Unduh Laporan CSV</button>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <div class="text-xs font-bold text-slate-800">Audit Log Aktivitas Terbaru</div>
            <ul class="space-y-1.5 text-xs text-slate-600">\${auditLogs.map(l => \`<li class="rounded-lg bg-slate-50 px-3 py-1.5">\${esc(l)}</li>\`).join('')}</ul>
          </div>
        \`;
      }

      document.getElementById('screenContainer').innerHTML = headerHtml + bodyHtml;
    }

    function renderAll() { renderNav(); renderFlowBanner(); renderScreen(); }
    renderAll();
  </script>
</body>
</html>`;

    return {
      design_system: {
        palette: [
          { name: 'Primary', hex: '#2563EB', usage: 'CTA utama & navigasi aktif' },
          { name: 'Surface', hex: '#FFFFFF', usage: 'Kartu, sidebar & kontainer utama' },
          { name: 'Canvas', hex: '#F8FAFC', usage: 'Latar halaman bersih' },
          { name: 'Success', hex: '#10B981', usage: 'Status selesai & fitur tercakup' },
          { name: 'Warning', hex: '#F59E0B', usage: 'Status pending / menunggu approval' },
        ],
        typography: 'Plus Jakarta Sans (Heading 20-24px Bold) + Inter (Body 14px Regular, Tabular Nums)',
        layout_notes:
          spec?.uiux_handoff?.design_direction ||
          'Sidebar navigasi 1:1 sesuai Struktur Navigasi Analis + Role Switcher RBAC + Banner Alur + Layar interaktif dengan shared state.',
      },
      pinterest_references: options?.pinterestRefs || [],
      feature_coverage: featureCoverage,
      flow_mapping: flowMapping,
      screens,
      preview_html: previewHtml,
      programmer_handoff: `Implementasikan ${screens.length} layar (${screens.map((s) => s.name).join(', ')}) yang mencakup ${featureCoverage.length} fitur Analis mengikuti alur: ${flowSteps.join(' -> ')}. Pertahankan RBAC role switcher, validasi form, state loading/empty/error, dan export CSV.`,
      applied_skills: options?.appliedSkills,
    };
  }

  if (stage === 'programmer') {
    const appHtml = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>ProjectInDong MVP App</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-zinc-50 text-zinc-900 p-6 font-sans"><div class="max-w-4xl mx-auto space-y-5"><div class="flex flex-wrap items-center justify-between gap-3"><div><h1 class="text-xl font-bold">Aplikasi Operasional MVP</h1><p class="text-xs text-zinc-500">Mode Demo Fungsional — Data tersimpan di browser</p></div></div><form id="orderForm" class="grid sm:grid-cols-4 gap-2 rounded-xl border border-zinc-200 bg-white p-4"><input id="custName" required placeholder="Nama Pelanggan" class="rounded-lg border border-zinc-200 px-3 py-2 text-xs"/><input id="itemDesc" required placeholder="Layanan / Item" class="rounded-lg border border-zinc-200 px-3 py-2 text-xs"/><input id="amount" type="number" required placeholder="Nominal (Rp)" class="rounded-lg border border-zinc-200 px-3 py-2 text-xs"/><button class="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">+ Simpan Order</button></form><div class="rounded-xl border border-zinc-200 bg-white overflow-hidden"><table class="w-full text-left text-xs"><thead class="bg-zinc-50 text-zinc-500"><tr><th class="p-3">Pelanggan</th><th class="p-3">Layanan</th><th class="p-3">Nominal</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr></thead><tbody id="rows" class="divide-y divide-zinc-100"></tbody></table></div></div><script>let items=[{id:1,name:'Budi Santoso',desc:'Paket Reguler',amount:120000,status:'Pending'},{id:2,name:'Siti Rahma',desc:'Paket Express',amount:250000,status:'Selesai'}];function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}function render(){document.getElementById('rows').innerHTML=items.map(i=>'<tr><td class="p-3 font-medium">'+esc(i.name)+'</td><td class="p-3">'+esc(i.desc)+'</td><td class="p-3">Rp '+Number(i.amount).toLocaleString('id-ID')+'</td><td class="p-3"><span class="rounded-full px-2 py-0.5 font-medium '+(i.status==='Selesai'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700')+'">'+i.status+'</span></td><td class="p-3 text-right space-x-2"><button onclick="toggle('+i.id+')" class="text-indigo-600 hover:underline">Ubah Status</button><button onclick="del('+i.id+')" class="text-rose-600 hover:underline">Hapus</button></td></tr>').join('')}window.toggle=id=>{items=items.map(i=>i.id===id?{...i,status:i.status==='Pending'?'Selesai':'Pending'}:i);render()};window.del=id=>{items=items.filter(i=>i.id!==id);render()};document.getElementById('orderForm').onsubmit=e=>{e.preventDefault();items.unshift({id:Date.now(),name:custName.value,desc:itemDesc.value,amount:amount.value,status:'Pending'});e.target.reset();render()};render();</script></body></html>`;

    return {
      architecture_summary: 'Aplikasi web modular HTML5 + Tailwind + Vanilla JS dengan proteksi XSS (HTML escaping) dan skema SQL siap pakai.',
      setup_instructions: 'Ekstrak ZIP lalu buka index.html di browser, atau import schema.sql ke MySQL/PostgreSQL.',
      files: [
        { path: 'index.html', language: 'html', content: appHtml },
        {
          path: 'schema.sql',
          language: 'sql',
          content: `CREATE TABLE users (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(120) UNIQUE NOT NULL,\n  role ENUM('admin','staff','user') DEFAULT 'user'\n);\n\nCREATE TABLE orders (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  user_id INT,\n  customer_name VARCHAR(120) NOT NULL,\n  service_name VARCHAR(150) NOT NULL,\n  total_amount DECIMAL(12,2) NOT NULL,\n  status ENUM('Pending','Diproses','Selesai','Batal') DEFAULT 'Pending',\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);`,
        },
      ],
      preview_html: appHtml,
    };
  }

  return {
    overall_score: 88,
    summary: 'Implementasi MVP sudah memenuhi alur inti PRD dan aman dari XSS dasar, dengan 1 saran perbaikan validasi nominal negatif.',
    test_cases: [
      { id: 'TC-01', module: 'Order', scenario: 'Tambah order valid', steps: ['Isi nama, layanan, nominal', 'Klik Simpan'], expected: 'Data muncul di baris teratas', status: 'pass' },
      { id: 'TC-02', module: 'Workflow', scenario: 'Ubah status Pending ke Selesai', steps: ['Klik Ubah Status'], expected: 'Badge berubah hijau (Selesai)', status: 'pass' },
      { id: 'TC-03', module: 'Keamanan', scenario: 'Input script XSS di nama pelanggan', steps: ['Masukkan <script>alert(1)</script>'], expected: 'Tampil sebagai teks biasa (escaped)', status: 'pass' },
      { id: 'TC-04', module: 'Validasi', scenario: 'Input nominal negatif (-5000)', steps: ['Isi nominal -5000', 'Klik Simpan'], expected: 'Form menolak nilai <= 0', status: 'warn' },
    ],
    bugs: [
      {
        id: 'BUG-01',
        severity: 'medium',
        file: 'index.html',
        title: 'Input nominal belum membatasi angka negatif',
        detail: 'Field input type="number" belum memiliki atribut min="1" sehingga user bisa memasukkan nilai 0 atau negatif.',
        fix_suggestion: 'Tambahkan atribut min="1" pada input #amount dan validasi Number(amount.value) > 0 sebelum simpan.',
      },
    ],
    security_checks: [
      'Sanitasi XSS pada tabel render: PASS (fungsi esc() aktif).',
      'Validasi angka positif pada form nominal: PERLU PERBAIKAN (BUG-01).',
    ],
  };
}
