# RBAC & Security Controls Matrix (`durian-farm-api`)

- **Status**: `VERIFIED` (terhadap `durian-farm-api` @ `e1cd11c`)
- **Tanggal Sinkronisasi**: `2026-11-25`
- **Laporan Audit Lengkap**: [`../development/PHASE_2_SECURITY_AUDIT.md`](../development/PHASE_2_SECURITY_AUDIT.md)

---

## 1. Arsitektur Autentikasi & Otorisasi Aktual

| Lapisan | Mekanisme Aktual | Bukti |
|---|---|---|
| API Authentication | Laravel Sanctum Bearer Token (`expiration = 43200` menit / 30 hari; pruning harian `sanctum:prune-expired --hours=24`) | `config/sanctum.php:55`, `AuthController.php:36-41`, `routes/console.php:13` |
| Web Admin Panel (`/admin`) | Session + CSRF (`PreventRequestForgery`) + `User::canAccessPanel()` (hanya `is_active = true` dan role `super_admin`, `admin`, `petani`, `pemerintah_desa`, legacy `owner`/`plantation_manager`) | `AdminPanelProvider.php:56-69`, `User.php:133-149` |
| IoT Machine-to-Machine | Shared secret header `X-IoT-Ingest-Key` dibandingkan dengan `hash_equals()` + layered rate limiter | `IotDeviceController.php:174-179`, `AppServiceProvider.php:66-98` |
| RBAC Enforcement | Custom Eloquent RBAC (`roles`, `permissions`, `user_roles`, `role_permissions`) + middleware `CheckPermission` (`permission:*`) & `CheckRole` (`role:*`) | `CheckPermission.php`, `CheckRole.php`, `bootstrap/app.php:19-23` |
| Privilege Escalation Guard | `RoleHierarchyService` melindungi role `super_admin`: non-`super_admin` tidak dapat melihat/menetapkan/mencabut role `super_admin`, mengubah/menonaktifkan akun `super_admin`, atau mengubah role dirinya sendiri | `RoleHierarchyService.php:16-118`, `UserController.php:78-80,132-144,181-183` |
| Territorial Data Isolation | `TerritoryScopeService` (memoized per-request) membatasi akses wilayah untuk `pemerintah_desa`, `petani`, dan `tenaga_kerja`; `super_admin` & `admin` unrestricted | `TerritoryScopeService.php:22-329` |
| Laravel Policies (`app/Policies/`) | `NOT_IMPLEMENTED` — otorisasi berada di middleware, service, controller, dan static methods Filament Resource | Struktur `app/` |

---

## 2. Matriks Permission Aktual (27 Permissions × 5 Role Aktif)

Sumber: `database/seeders/RbacSeeder.php:16-140`.

| Permission | `super_admin` | `admin` | `petani` | `tenaga_kerja` | `pemerintah_desa` |
|---|:---:|:---:|:---:|:---:|:---:|
| `users.manage`, `users.view` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `roles.manage` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `roles.view` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `organizations.manage` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `organizations.view` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `territory.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `territory.view` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `gardens.manage` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `blocks.request` | ✅ | ✅ | ❌ | ❌ | ✅ |
| `ownership.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `ownership.view` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `varieties.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `trees.manage` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `trees.view`, `trees.measure` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `activities.record`, `activities.view` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `harvest.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `harvest.record`, `harvest.view` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `products.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `products.view` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `reports.view` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `reports.export` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `audit.view` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `sync.access` | ✅ | ✅ | ❌ | ✅ | ❌ |

---

## 3. Backlog Temuan Keamanan (Open — Kandidat Security Sprint 3)

| ID | Severity | Ringkasan | Bukti |
|---|---|---|---|
| `SEC-01` | Medium | `OwnerController` (API) tidak memakai `TerritoryScopeService` (kebocoran PII `owners` lintas wilayah untuk `petani`). | `OwnerController.php:21-87` |
| `SEC-02` | Medium | `throttle:api` (120/min) didefinisikan namun tidak dipasang pada grup `auth:sanctum` di `routes/api.php`. | `AppServiceProvider.php:51-53`, `routes/api.php:51` |
| `SEC-03` | Medium | Akun `is_active = false` tidak dicabut tokennya saat deaktivasi dan masih bisa mengakses 4 endpoint `auth:sanctum` tanpa `permission:` (`/auth/logout`, `/auth/me`, `/my-assignments`, `/dashboard/summary`). | `UserController.php:186`, `routes/api.php:53-54,75,239` |
| `SEC-04` | Low-Medium | `PruneSoftDeletedRecordsCommand` & `TrashBin::forceDeleteRecord` menulis `$record->getAttributes()` mentah (termasuk hash `password` untuk `User`) ke `audit_logs.old_values`. | `PruneSoftDeletedRecordsCommand.php:147`, `TrashBin.php:350` |
| `SEC-05` | Low-Medium | `per_page` tanpa batas atas pada `UserController::index()` dan `OrganizationController::index()`. | `UserController.php:55`, `OrganizationController.php:29` |
| `SEC-06` | Low | `HarvestSeasonResource` (Filament) belum memakai `TerritoryScopeService` pada `getEloquentQuery()`. | `HarvestSeasonResource.php` |
| `SEC-07` | Low | Edge-case `pemerintah_desa` dengan `village_id = null` pada `BlockController::store()`. | `BlockController.php:81-84` |
| `SEC-08` | Low | Pesan exception mentah `$e->getMessage()` ditampilkan di notifikasi Filament `TrashBin`. | `TrashBin.php:373` |
