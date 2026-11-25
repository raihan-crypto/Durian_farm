# Specification Milestone Coordination Report (`durian-farm-specification`)

- **Tanggal**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-specification`
- **Branch / HEAD**: `main` @ `45ed91ba5dd11a2ffc1f353628f98ed4415e11c8` (`45ed91b`)
- **Baseline `SPEC_VERSION`**: `0.2.0-baseline-sync` *(dipertahankan utuh)*
- **Mode Koordinasi Paralel**: Isolasi penuh pada `durian-farm-specification` — **0 akses baca/tulis ke `durian-farm-api`** selama audit backend paralel berlangsung.

---

## 1. Status Baseline & Artefak Uncommitted di `durian-farm-specification`

Dokumen baseline ter-commit (`45ed91b`) **tidak diubah**. File yang saat ini berstatus untracked di `docs/development/`:

| File | Status Git | Peran |
|---|---|---|
| `docs/development/PHASE_2_COMMIT_AND_PUSH_REPORT.md` | Untracked | Laporan commit & push Phase 2 (`45ed91b`) |
| `docs/development/BACKEND_STABILIZATION_REPORT.md` | Untracked | Laporan stabilisasi backend (`SEC-01`..`SEC-08`) — *menunggu sinkronisasi hasil audit backend paralel* |
| `docs/development/WEB_FOUNDATION_REPORT.md` | Untracked | Laporan fondasi repository `durian-farm-web` |
| `docs/development/MOBILE_FOUNDATION_REPORT.md` | Untracked | Laporan fondasi & vertical slice `durian-farm-mobile` |
| `docs/development/DAILY_MILESTONE_REPORT.md` | Untracked | Ringkasan harian lintas 4 repository |
| `docs/development/SPECIFICATION_MILESTONE_COORDINATION_REPORT.md` | Untracked (Baru) | Laporan koordinasi paralel, temuan ketidaksesuaian antar dokumen, & daftar `PENDING BACKEND VERIFICATION` |

---

## 2. Daftar Item `PENDING BACKEND VERIFICATION`

Seluruh klaim spesifikasi/kontrak berikut ditandai **`PENDING BACKEND VERIFICATION`** hingga agent audit backend paralel menyelesaikan verifikasi atas `durian-farm-api`:

| ID | Area Spesifikasi | Item yang Membutuhkan Verifikasi Backend | Dokumen Terkait |
|---|---|---|---|
| `PBV-01` | Security & RBAC (`SEC-01`..`SEC-08`) | Konfirmasi hasil audit independen atas remediasi `SEC-01` s/d `SEC-08` (`OwnerController` scoping, `throttle:api`, `EnsureUserIsActive`, token revocation, `old_values` filter, `per_page` clamp, `HarvestSeasonResource` scoping, `BlockController` village guard, `TrashBin` error message) sebelum status `Open` pada spesifikasi diubah. | `docs/security/RBAC_AND_SECURITY_MATRIX.md`, `docs/api/API_CONTRACTS_V1.md` |
| `PBV-02` | Security (`BASE-02`) | Status akhir `.env.save`, rotasi `APP_KEY`, `.gitignore`, dan keputusan Git history scrubbing di `durian-farm-api`. | `docs/development/PHASE_2_FINAL_REVIEW_REPORT.md` |
| `PBV-03` | Web CORS & Auth Contract | Verifikasi konfigurasi CORS backend untuk origin frontend `durian-farm-web` (`http://localhost:5173`) tanpa menambah endpoint baru. | `docs/api/API_CONTRACTS_V1.md`, `docs/development/WEB_FOUNDATION_REPORT.md` |
| `PBV-04` | Database Live Parity | Kesesuaian skema MariaDB live terhadap 50 migration dan 37 tabel domain terdokumentasi. | `docs/database/README.md`, `docs/database/DATA_DICTIONARY.md` |
| `PBV-05` | Mobile SQLite Schema (`MOBILE_SQLITE_SCHEMA.md`) | Verifikasi skema SQLite offline lokal (`LocalDatabase` v2) dan keselarasan field terhadap `OFFLINE_SYNC_CONTRACT.md` sebelum authoring `docs/database/MOBILE_SQLITE_SCHEMA.md`. | `docs/database/README.md`, `docs/api/OFFLINE_SYNC_CONTRACT.md` |

---

## 3. Temuan Ketidaksesuaian Antar Dokumen (Dicatat — Tidak Diubah Berdasarkan Asumsi)

| ID | Dokumen Terlibat | Ketidaksesuaian Teridentifikasi | Alasan Tidak Diubah Otomatis |
|---|---|---|---|
| `DISC-01` | `AGENTS.md:45-46`, `docs/architecture/CROSS_REPO_DEPENDENCIES.md:11-12` vs `WEB_FOUNDATION_REPORT.md`, `MOBILE_FOUNDATION_REPORT.md` | Dokumen baseline masih menyebut `durian-farm-web` dan `durian-farm-mobile` sebagai `Planned` / `Belum diinisialisasi`, sementara laporan milestone mencatat keduanya sudah diinisialisasi lokal. | Kedua repo baru belum memiliki initial commit maupun remote resmi; perubahan baseline menunggu persetujuan. |
| `DISC-02` | `docs/security/RBAC_AND_SECURITY_MATRIX.md`, `docs/api/API_CONTRACTS_V1.md` vs `docs/development/BACKEND_STABILIZATION_REPORT.md` | Spesifikasi baseline masih menandai `SEC-01`..`SEC-08` sebagai `Open` (sesuai commit `e1cd11c`), sementara laporan stabilisasi mencatat perbaikan lokal uncommitted. | Berstatus **`PENDING BACKEND VERIFICATION`**; spesifikasi baseline baru boleh diperbarui setelah audit backend paralel selesai dan perubahan backend resmi di-commit. |
| `DISC-03` | `SPEC_VERSION` (`0.2.0-baseline-sync`) vs `AGENTS.md:43`, `standards/REPOSITORY_MANAGEMENT.md:71` | Teks contoh pada dua dokumen Foundation governance masih mencantumkan `0.1.0-foundation`. | Termasuk dokumen Foundation governance; tidak diubah tanpa persetujuan eksplisit. |
| `DISC-04` | `docs/development/BACKEND_STABILIZATION_REPORT.md:47` | Memuat relative link keluar root repository (`../../../durian-farm-api/docs/security/BASE_02_APP_KEY_EXPOSURE_INVESTIGATION.md`) yang akan rusak jika dirender di GitHub. | Dicatat untuk perbaikan ke inline code path sebelum commit laporan milestone. |

---

## 4. Hasil Validasi `durian-farm-specification`

- **Git Baseline**: `main` @ `45ed91ba5dd11a2ffc1f353628f98ed4415e11c8`, `SPEC_VERSION` = `0.2.0-baseline-sync` (`0` file baseline dimodifikasi, `0` file dihapus).
- **Markdown & Internal Links**: `53` file Markdown (termasuk laporan ini), `0` broken internal link dalam repo, `0` unclosed code fence, `1` temuan cross-repo relative link (`DISC-04`).
- **Isolasi Paralel**: `durian-farm-api` **tidak diakses maupun diubah sama sekali**.

---

## 5. Pekerjaan yang Masih Tertunda (Menunggu Instruksi & Hasil Audit Backend Paralel)

1. Menerima hasil audit read-only backend dari agent paralel untuk menutup item `PBV-01` s/d `PBV-05`.
2. Setelah disetujui pengguna: memperbaiki `DISC-04` (cross-repo link di `BACKEND_STABILIZATION_REPORT.md`), menyelaraskan `DISC-01` s/d `DISC-03`, dan authoring `docs/database/MOBILE_SQLITE_SCHEMA.md`.
3. Melakukan explicit `git add`, commit, dan push pada `durian-farm-specification` hanya setelah persetujuan pengguna.
