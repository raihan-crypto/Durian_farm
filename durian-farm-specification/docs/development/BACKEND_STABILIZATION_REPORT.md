# Backend Stabilization Report (`durian-farm-api`)

- **Tanggal**: `2026-11-25`
- **Repository**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api`
- **Baseline HEAD**: `e1cd11c2f7d1ba37e30be8012f86de53988dddea` (perubahan belum di-commit; menunggu persetujuan eksplisit)
- **Specification Baseline**: `0.2.0-baseline-sync`
- **Status Security Sprint 3 (`SEC-01` s/d `SEC-08`)**: **`VERIFIED`** *(berdasarkan final review Security Sprint 3 — `10/10` PASS, full regression `162/162` PASS)*
- **Status `BASE-02`**: **`PENDING`** *(belum dieksekusi, menunggu persetujuan khusus)*

---

## 1. Pekerjaan yang Dilaksanakan & Cakupan Verifikasi (`SEC-01` s/d `SEC-08`)

Seluruh 8 temuan Security Sprint 3 (`SEC-01` s/d `SEC-08`) dari Phase 2 Security Audit telah diimplementasikan secara non-breaking dan diverifikasi melalui kombinasi **automated test** (`10/10` test pada `SecuritySprint3HardeningTest.php` + full regression `162/162`), **code review**, serta **live integration test** (untuk alur autentikasi Mobile <-> Backend):

| ID | Perbaikan yang Diterapkan | File | Metode Verifikasi | Status |
|---|---|---|---|---|
| `SEC-01` | Menerapkan `TerritoryScopeService` pada `OwnerController::index()` dan `OwnerController::show()` untuk mencegah IDOR lintas wilayah oleh role `petani`. | `app/Http/Controllers/Api/V1/OwnerController.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-02` | Memasang rate limiter `throttle:api` (120 req/min) pada route group `auth:sanctum`. | `routes/api.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-03` | Membuat middleware `EnsureUserIsActive` (alias `active`) pada seluruh route `auth:sanctum` dan mencabut token Sanctum aktif (`$user->tokens()->delete()`) saat akun dinonaktifkan pada `UserController::destroy()` & `update()`. | `app/Http/Middleware/EnsureUserIsActive.php`, `bootstrap/app.php`, `routes/api.php`, `app/Http/Controllers/Api/V1/UserController.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review + Live Auth Slice (`401` pasca-logout) | `VERIFIED` |
| `SEC-04` | Memfilter `password` dan `remember_token` dari `$record->getAttributes()` sebelum snapshot ke `audit_logs.old_values` saat prune / force delete. | `app/Console/Commands/PruneSoftDeletedRecordsCommand.php`, `app/Filament/Pages/TrashBin.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-05` | Menambahkan batas atas `per_page` (`min(max(..., 1), 100)`) pada `UserController::index()` dan `OrganizationController::index()`. | `app/Http/Controllers/Api/V1/UserController.php`, `app/Http/Controllers/Api/V1/OrganizationController.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-06` | Menambahkan `getEloquentQuery()` dengan `TerritoryScopeService` pada `HarvestSeasonResource` (Filament). | `app/Filament/Resources/HarvestSeasons/HarvestSeasonResource.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-07` | Mewajibkan `! empty($user->village_id)` bagi `pemerintah_desa` pada `BlockController::store()`. | `app/Http/Controllers/Api/V1/BlockController.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |
| `SEC-08` | Mengganti pesan exception mentah `$e->getMessage()` di notifikasi Filament `TrashBin` dengan logging server (`Log::error`) dan pesan generik aman. | `app/Filament/Pages/TrashBin.php` | Automated Test (`SecuritySprint3HardeningTest`) + Code Review | `VERIFIED` |

---

## 2. File Baru & Dimodifikasi

- **Baru**:
  - `app/Http/Middleware/EnsureUserIsActive.php`
  - `tests/Feature/SecuritySprint3HardeningTest.php`
  - `docs/security/BASE_02_APP_KEY_EXPOSURE_INVESTIGATION.md` *(dari tahap investigasi sebelumnya; terpisah dari perubahan kode Sprint 3)*
- **Dimodifikasi**:
  - `bootstrap/app.php`
  - `routes/api.php`
  - `app/Http/Controllers/Api/V1/OwnerController.php`
  - `app/Http/Controllers/Api/V1/UserController.php`
  - `app/Http/Controllers/Api/V1/OrganizationController.php`
  - `app/Http/Controllers/Api/V1/BlockController.php`
  - `app/Console/Commands/PruneSoftDeletedRecordsCommand.php`
  - `app/Filament/Pages/TrashBin.php`
  - `app/Filament/Resources/HarvestSeasons/HarvestSeasonResource.php`

---

## 3. Pengujian & Hasil Final Review

### 3.1 Automated Tests (SQLite `:memory:` — Tidak Menyentuh MariaDB)
- **Security Sprint 3 Suite (`SecuritySprint3HardeningTest.php`)**: **PASS — `10/10` tests passed** (mencakup `SEC-01` s/d `SEC-08`).
- **Full Backend Regression (`php artisan test --compact`)**: **PASS — `162/162` tests passed, `1.179` assertions, `0` failures** (`152` baseline existing + `10` Security Sprint 3).

### 3.2 Static Quality & Git Hygiene Checks (Code Review)
- **Laravel Pint (`vendor/bin/pint --test`)**: **PASS**.
- **`git diff --check`**: **PASS** (`0` whitespace error / conflict marker).

### 3.3 Live Integration Test
- **Mobile <-> Backend Auth Vertical Slice**: **PASS (`1/1`)** via `php -S 127.0.0.1:8099` menggunakan SQLite terisolasi (`login`, secure storage, `/api/v1/auth/me`, `/api/v1/dashboard/summary`, `logout` + revoked `401`, invalid credentials `401`).

---

## 4. Item `NOT_VERIFIED`, `PENDING` & Catatan

- **`BASE-02` (`.env.save` & rotasi `APP_KEY`)**: **`PENDING`** — belum dieksekusi sesuai aturan persetujuan khusus. Referensi laporan investigasi: `durian-farm-api/docs/security/BASE_02_APP_KEY_EXPOSURE_INVESTIGATION.md`.
- **MariaDB live**: **`NOT_VERIFIED`** — tidak disentuh demi keselamatan database.
- **Folder `durian-farm-api/mobile/`**: Dipertahankan utuh (tidak dihapus) sementara `durian-farm-mobile` diekstrak ke repository terpisah.
- **Commit Hash**: Belum di-commit (tetap pada `e1cd11c` dengan perubahan uncommitted siap review/commit).
