import type { ChatMessage } from '@/lib/llm';
import type { AnalystSpec } from '@/brains/analyst';
import type { UiuxOutput } from '@/brains/uiux';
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
    summary: `Platform web terintegrasi untuk "${topic}" dengan manajemen role (RBAC), alur transaksi tervalidasi, dashboard real-time, dan pelaporan otomatis.`,
    prd_markdown: `## 1. Latar Belakang & Tujuan
Membangun aplikasi web **${title}** untuk menggantikan pencatatan manual menjadi alur digital yang cepat, transparan, dan mudah diaudit.

## 2. Matriks Aktor & Hak Akses (RBAC)
| Role | Hak Akses Utama | Batasan |
| :--- | :--- | :--- |
| **Admin** | Kelola master data, user, approval, & laporan penuh | Wajib login & tercatat di audit log |
| **Staff / Operator** | Input transaksi harian, update status progres | Tidak bisa hapus data historis |
| **Pelanggan / User** | Buat permintaan/order & lacak status real-time | Hanya melihat data miliknya sendiri |

## 3. Functional Requirements
- **FR-01:** Autentikasi & manajemen hak akses berbasis role.
- **FR-02:** Form input transaksi/order dengan validasi otomatis.
- **FR-03:** Pelacakan status workflow (Pending → Diproses → Selesai / Dibatalkan).
- **FR-04:** Dashboard ringkasan KPI & filter pencarian cepat.
- **FR-05:** Export laporan ke CSV/PDF.

## 4. Edge Cases & Validasi Bisnis
- Mencegah *double submit* dengan tombol disable saat proses berlangsung.
- Pembatalan hanya diizinkan saat status masih **Pending**; setelah **Diproses** wajib persetujuan Admin.`,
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
    UC2("Buat Permintaan / Order")
    UC3("Lacak Status Real-Time")
    UC4("Proses & Update Status")
    UC5("Kelola Master Data & Laporan")
  end

  User --> UC1
  User --> UC2
  User --> UC3
  Staff --> UC1
  Staff --> UC4
  Admin --> UC1
  Admin --> UC4
  Admin --> UC5`,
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
      design_direction: 'Clean Light Minimalist (Putih bersih, border halus zinc-200, aksen Indigo-600 & Emerald-500).',
      pages: [
        { name: 'Dashboard Ringkasan', role: 'Admin & Staff', purpose: 'Pantau KPI & antrean order', key_components: ['KPI Cards', 'Status Filter', 'Recent Table'] },
        { name: 'Form Buat Order', role: 'User & Staff', purpose: 'Input permintaan baru dengan validasi', key_components: ['Form Input', 'Kalkulasi Total', 'Submit CTA'] },
        { name: 'Pelacakan Status', role: 'Semua Role', purpose: 'Timeline progres transaksi', key_components: ['Search Code', 'Stepper Status'] },
      ],
      user_flows: ['Login -> Dashboard -> Buat Order -> Approval Admin -> Status Selesai'],
    },
  };
}

export async function runDemoStage(stage: 'uiux' | 'programmer' | 'qa'): Promise<UiuxOutput | ProgrammerOutput | QaOutput> {
  await delay(1100);

  if (stage === 'uiux') {
    return {
      design_system: {
        palette: [
          { name: 'Primary', hex: '#4F46E5', usage: 'Tombol utama & active tab' },
          { name: 'Surface', hex: '#FFFFFF', usage: 'Card & latar utama' },
          { name: 'Success', hex: '#10B981', usage: 'Status selesai / valid' },
          { name: 'Warning', hex: '#F59E0B', usage: 'Status pending / menunggu' },
        ],
        typography: 'Inter — Heading SemiBold 20-24px, Body Regular 14px, Label 12px',
        layout_notes: 'Sidebar navigasi kiri + Top header + Grid KPI 3 kolom + Tabel responsif.',
      },
      screens: [
        { name: 'Dashboard Utama', description: 'Ringkasan metrik & daftar order aktif', wireframe_notes: 'Header -> 3 KPI Cards -> Tabel Order dengan aksi cepat' },
        { name: 'Form Input Baru', description: 'Modal/form tambah transaksi', wireframe_notes: 'Input Nama -> Pilih Layanan -> Catatan -> Tombol Simpan' },
      ],
      preview_html: `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"/><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-zinc-50 text-zinc-900 p-6 font-sans"><div class="max-w-4xl mx-auto space-y-5"><div class="flex items-center justify-between"><div><h1 class="text-xl font-bold">Dashboard Operasional (Prototype UI/UX)</h1><p class="text-xs text-zinc-500">Clean Light Mode · Interactive Wireframe</p></div><button onclick="alert('Form Tambah Order dibuka!')" class="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">+ Tambah Data</button></div><div class="grid grid-cols-3 gap-4"><div class="rounded-xl border border-zinc-200 bg-white p-4"><div class="text-xs text-zinc-500">Total Hari Ini</div><div class="mt-1 text-2xl font-bold">24</div></div><div class="rounded-xl border border-zinc-200 bg-white p-4"><div class="text-xs text-zinc-500">Menunggu Approval</div><div class="mt-1 text-2xl font-bold text-amber-600">5</div></div><div class="rounded-xl border border-zinc-200 bg-white p-4"><div class="text-xs text-zinc-500">Selesai</div><div class="mt-1 text-2xl font-bold text-emerald-600">19</div></div></div><div class="rounded-xl border border-zinc-200 bg-white overflow-hidden"><div class="border-b border-zinc-100 px-4 py-3 text-xs font-semibold">Antrean Terbaru</div><table class="w-full text-left text-xs"><thead class="bg-zinc-50 text-zinc-500"><tr><th class="p-3">Kode</th><th class="p-3">Pelanggan</th><th class="p-3">Status</th><th class="p-3 text-right">Total</th></tr></thead><tbody class="divide-y divide-zinc-100"><tr><td class="p-3 font-mono">#ORD-101</td><td class="p-3">Budi Santoso</td><td class="p-3"><span class="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700 font-medium">Pending</span></td><td class="p-3 text-right font-semibold">Rp 120.000</td></tr><tr><td class="p-3 font-mono">#ORD-102</td><td class="p-3">Siti Rahma</td><td class="p-3"><span class="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 font-medium">Selesai</span></td><td class="p-3 text-right font-semibold">Rp 250.000</td></tr></tbody></table></div></div></body></html>`,
      programmer_handoff: 'Gunakan komponen tabel terfilter, state localStorage untuk demo MVP, dan validasi form sebelum submit.',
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
