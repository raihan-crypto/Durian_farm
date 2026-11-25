# Durian Farm Specification (`durian-farm-specification`)

**Single Source of Truth** & **Enterprise AI Development Framework** untuk ekosistem **Sistem Informasi Manajemen Perkebunan Durian**.

---

## 1. Tujuan Repository

Repository ini mengelola seluruh spesifikasi sistem, aturan bisnis, kontrak data & API, standar rekayasa, tata kelola keamanan, Architecture Decision Records (ADR), serta proses *Cross-Repository Change Management* dengan pendekatan **Flexible Enterprise Architecture**:

- Perubahan kecil tetap ringan dan cepat tanpa birokrasi dokumen berlebihan.
- Perubahan menengah, besar, dan breaking melalui *Impact Analysis* dan gate persetujuan sebelum implementasi.
- AI Coding Agent dapat menerima permintaan dalam bahasa sehari-hari dan mengeksekusi perubahan lintas repository secara terkendali.

---

## 2. Hubungan Antar-Repository

| Repository | Peran | Stack | Status |
|---|---|---|---|
| **`durian-farm-specification`** *(repo ini)* | Single Source of Truth (Spesifikasi, Standar, ADR, Template, AI Governance) | Markdown, Documentation as Code | Aktif (Foundation Phase) |
| **`durian-farm-api`** | Backend REST API (`/api/v1`), Admin Panel Filament, Public Web Blade, MariaDB *(saat ini juga memuat `mobile/`)* | Laravel 13, PHP 8.3, Filament 5, MariaDB, Sanctum, Custom RBAC | Aktif (Baseline `e1cd11c`) |
| **`durian-farm-web`** | Aplikasi Web terpisah (jika dipisahkan dari backend) | Planned | Belum diinisialisasi |
| **`durian-farm-mobile`** | Aplikasi Mobile Petani Offline-First (ekstraksi dari `durian-farm-api/mobile`) | Flutter, Dart, SQLite | Belum diinisialisasi |

Lihat detail pemetaan dampak lintas repo di [`docs/architecture/CROSS_REPO_DEPENDENCIES.md`](./docs/architecture/CROSS_REPO_DEPENDENCIES.md).

---

## 3. Struktur Repository

```text
durian-farm-specification/
├── AGENTS.md                           # Instruksi utama AI (native Google Antigravity)
├── README.md                           # Panduan utama repository ini
├── .gitignore                          # Aturan pengecualian file OS/IDE/secrets
├── .agents/
│   ├── rules/                          # Workspace rules (native Google Antigravity)
│   ├── skills/                         # Progressive-disclosure skills (native Google Antigravity)
│   └── workflows/                      # Runbook referensi internal proyek (dokumentasi)
├── standards/                          # Standar AI, repo, docs, change, impact, security, test, git, coding
├── templates/                          # 8 template standar (Spec, CR, Impact, Plan, ADR, Security, Test, Report)
└── docs/
    ├── architecture/                   # Arsitektur sistem & cross-repo dependencies
    ├── business/                       # Business requirements & business rules (PENDING_AUDIT)
    ├── database/                       # ERD, Data Dictionary & Mobile SQLite schema (PENDING_AUDIT)
    ├── api/                            # Kontrak REST API /api/v1 & sync protocol (PENDING_AUDIT)
    ├── security/                       # Auth, RBAC, multi-tenancy & baseline Security Sprint 2
    ├── adr/                            # Architecture Decision Records (ADR-0001+)
    ├── changes/                        # Arsip Change Request & Cross-Repo Change Report
    └── development/                    # Laporan implementasi framework (Foundation Report, dll.)
```

---

## 4. Cara Penggunaan

### Bagi Pengguna / Pemilik Produk
Berikan instruksi dalam bahasa sehari-hari, misalnya:
> *"Ubah fitur pencatatan panen agar mendukung kualitas buah, berat bersih, dan harga jual."*

AI Agent akan:
1. Mengklasifikasikan skala perubahan (`Small`, `Medium`, `Large`, `Breaking`).
2. Membaca spesifikasi terkait di `docs/` dan memverifikasi kode aktual di `../durian-farm-api`.
3. Menyusun Impact Analysis lintas lapisan (Database, API, Web, Mobile, Security).
4. Meminta persetujuan sebelum perubahan berisiko tinggi.
5. Mengimplementasikan hanya pada repository yang terdampak, memperbarui dokumentasi, menjalankan test suite, dan menyajikan laporan hasil serta *residual risks*.

### Bagi Developer & AI Coding Agent
- Baca [`AGENTS.md`](./AGENTS.md) dan [`standards/AI_COLLABORATION.md`](./standards/AI_COLLABORATION.md).
- Untuk Google Antigravity, buka multi-root workspace mencakup `durian-farm-specification` dan repository target (misal `durian-farm-api`) agar rules dan skills di `.agents/` ditemukan otomatis.
- Gunakan status eksplisit (`VERIFIED`, `PENDING_AUDIT`, `DRAFT`, `DEPRECATED`) pada setiap dokumen domain di `docs/`.
