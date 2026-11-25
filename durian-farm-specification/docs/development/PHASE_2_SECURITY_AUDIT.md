# Phase 2 — Security Audit Report (`durian-farm-api`)

- **Tanggal Audit**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` @ `e1cd11c` (pasca Security Sprint 1 & 2)
- **Verdict**: `APPROVED WITH OBSERVATIONS` *(fondasi hardening kuat, ditemukan 3 temuan Medium dan 4 temuan Low yang dicatat sebagai backlog perbaikan backend)*
- **Mode Audit**: Static Security Code Review (Non-Destructive; tidak mengubah konfigurasi, tidak membaca `.env`, tidak melakukan penetration testing destruktif).

---

## 1. Checklist Kontrol Keamanan Aktual

| Kontrol Keamanan | Status | Bukti Implementasi |
|---|---|---|
| Autentikasi API Sanctum + Token Expiration | `IMPLEMENTED` | `config/sanctum.php:55` (default 43.200 menit / 30 hari), `AuthController.php:36-41`, `routes/console.php:13` (`sanctum:prune-expired --hours=24`) |
| Password Hashing | `IMPLEMENTED` | `User.php:49` (`'password' => 'hashed'`), `UserController.php:84,150` (`Hash::make`), `AuthController.php:27` (`Hash::check`) |
| Privilege Escalation Guard (`super_admin`) | `IMPLEMENTED` | `RoleHierarchyService.php:16-118`, `UserController.php:78-80,132-144,181-183`, `RoleResource.php`, `UserResource.php` |
| Territory Scoping (API & Filament) | `PARTIALLY_IMPLEMENTED` | `TerritoryScopeService.php` diterapkan di 20+ controller API dan 13 Filament Resource; **terlewat di `OwnerController` (API) dan `HarvestSeasonResource` (Filament)** |
| Input Validation | `IMPLEMENTED` | 28 Form Requests + inline validation pada 4 controller; `ActivityPhotoUploadRequest.php:28` memvalidasi `image`, `mimes:jpeg,jpg,png,webp`, `max:5120` |
| Mass Assignment Protection | `IMPLEMENTED` | 100% model (37/37) memakai explicit `$fillable`; 0 kemunculan `$request->all()` dan 0 `$guarded = []` |
| SQL Injection Protection | `IMPLEMENTED` | Seluruh query menggunakan Eloquent/Query Builder; seluruh 25 baris `selectRaw`/`whereRaw` menggunakan ekspresi statis, whitelist `GROUP_MAP`, atau parameterized binding |
| XSS Protection | `IMPLEMENTED` | Seluruh public Blade view menggunakan `{{ }}` escaped; hanya 1 `{!! $svg !!}` pada `resources/views/filament/components/qr-modal.blade.php:3` (SVG hasil `Endroid\QrCode\Writer\SvgWriter`) |
| CSV Formula Injection Protection | `IMPLEMENTED` | `HarvestReportController.php:215-229` memanggil `$this->sanitizeCsvCell(...)` |
| CSRF Protection (Web & Filament) | `IMPLEMENTED` | `AdminPanelProvider.php:62` (`PreventRequestForgery::class`); API memakai stateless Sanctum Bearer token |
| Rate Limiting | `PARTIALLY_IMPLEMENTED` | 5 limiter aktif (`auth-login`, `public-tree`, `iot-telemetry`, `photo-upload`, `sync-batch`); limiter `api` (120/min) didefinisikan namun **tidak terpasang di `routes/api.php`** |
| File Upload Security | `IMPLEMENTED` | Validasi MIME/ukuran di `ActivityPhotoUploadRequest` & `PhotoUploadRequest`; re-encode gambar melalui GD ke WebP/JPEG (`PhotoStorageService.php:88-172`) yang melucuti payload non-image/EXIF |
| Public Tree Privacy (QR) | `IMPLEMENTED` | Token acak 40 karakter (`TreeQrCodeService.php:19-27`), whitelist field `PublicTreePresenter.php:16-116` tanpa PII/koordinat/UUID |
| IoT Ingest Auth | `IMPLEMENTED` | `IotDeviceController.php:174-179` menggunakan `hash_equals($configuredKey, $providedKey)` + layered rate limiter `iot-telemetry` |
| Audit Trail & Trash Bin Guard | `PARTIALLY_IMPLEMENTED` | `TrashBin.php` dikunci `super_admin` + `ALLOWED_MODELS` + dependency guard; namun `forceDeleteRecord` & `PruneSoftDeletedRecordsCommand` belum memfilter kolom sensitif pada `old_values` |

---

## 2. Daftar Temuan Keamanan

| ID | Severity | Temuan | Bukti (File & Baris) | Status |
|---|---|---|---|---|
| `SEC-01` | **Medium** | **IDOR / Kebocoran Data Lintas Wilayah pada `OwnerController` (API)**: `OwnerController::index()` dan `show()` tidak menggunakan `TerritoryScopeService`, sementara role `petani` memiliki permission `ownership.view` (`RbacSeeder.php:93`). Pengguna `petani` dapat melihat daftar seluruh `Owner` (`name`, `phone`, `address`) dan daftar kebun milik pemilik lain. | `app/Http/Controllers/Api/V1/OwnerController.php:21-87`, `routes/api.php:113,115`, `database/seeders/RbacSeeder.php:93` | Open (Backlog Backend) |
| `SEC-02` | **Medium** | **Rate Limiter `throttle:api` Tidak Terpasang pada Route API**: `RateLimiter::for('api', 120/min)` didefinisikan di `AppServiceProvider.php:51-53`, tetapi tidak dipasang pada grup `auth:sanctum` di `routes/api.php`. Sebanyak 145 dari 150 endpoint API tidak memiliki rate limit. | `app/Providers/AppServiceProvider.php:51-53`, `routes/api.php:51` | Open (Backlog Backend) |
| `SEC-03` | **Medium** | **Pengguna Non-Aktif (`is_active = false`) Masih Dapat Mengakses 4 Endpoint Sanctum & Token Tidak Dicabut saat Deaktivasi**: `CheckPermission` memblokir `is_active = false`, tetapi 4 endpoint `auth:sanctum` tidak memakai middleware `permission:` (`POST /auth/logout`, `GET /auth/me`, `GET /my-assignments`, `GET /dashboard/summary`). Selain itu, `UserController::destroy()` menonaktifkan akun tanpa mencabut token Sanctum aktif (`$user->tokens()->delete()`). | `app/Http/Controllers/Api/V1/UserController.php:186`, `routes/api.php:53-54,75,239`, `app/Http/Middleware/CheckPermission.php:27-29` | Open (Backlog Backend) |
| `SEC-04` | **Low-Medium** | **Potensi Pencatatan Hash Password ke `audit_logs.old_values` saat Force Delete / Prune `User`**: `PruneSoftDeletedRecordsCommand.php:147` dan `TrashBin.php:350` menyimpan `$record->getAttributes()` mentah ke `audit_logs.old_values` tanpa memfilter `password`/`remember_token` seperti yang dilakukan trait `Auditable` (`Auditable.php:16-21`). | `app/Console/Commands/PruneSoftDeletedRecordsCommand.php:147`, `app/Filament/Pages/TrashBin.php:350`, `app/Traits/Auditable.php:16-21` | Open (Backlog Backend) |
| `SEC-05` | **Low-Medium** | **Unbounded `per_page` pada `UserController` & `OrganizationController`**: Tidak ada batas atas (`max 100`) untuk parameter `per_page`, memungkinkan query besar untuk beban memori/DoS oleh akun berizin `users.view`/`organizations.view`. | `app/Http/Controllers/Api/V1/UserController.php:55`, `app/Http/Controllers/Api/V1/OrganizationController.php:29` | Open (Backlog Backend) |
| `SEC-06` | **Low** | **`HarvestSeasonResource` (Filament) Belum Menggunakan `TerritoryScopeService` pada `getEloquentQuery()`**: Berbeda dari `HarvestSessionResource` dan `HarvestRecordResource`, `HarvestSeasonResource` tidak membatasi query berdasarkan wilayah pada panel Filament. | `app/Filament/Resources/HarvestSeasons/HarvestSeasonResource.php` | Open (Backlog Backend) |
| `SEC-07` | **Low** | **Edge-Case Scoping `pemerintah_desa` Tanpa `village_id` pada `BlockController::store()`**: Kondisi `if (! empty($user->village_id) && $data['village_id'] !== $user->village_id)` melewati validasi apabila akun `pemerintah_desa` belum terikat ke `village_id` (`null`), memungkinkan pengajuan blok ke desa mana pun. | `app/Http/Controllers/Api/V1/BlockController.php:81-84` | Open (Backlog Backend) |
| `SEC-08` | **Low** | **Kebocoran Pesan Exception Mentah di UI Filament `TrashBin`**: `TrashBin::forceDeleteRecord` menampilkan `$e->getMessage()` ke notifikasi UI (termitigasi karena hanya dapat diakses `super_admin`). | `app/Filament/Pages/TrashBin.php:373` | Open (Backlog Backend) |

---

## 3. Rekomendasi Tindak Lanjut (Security Sprint 3 Candidate)

1. **(Prioritas Tinggi — `SEC-01`)**: Terapkan `TerritoryScopeService` pada `OwnerController::index()` dan `OwnerController::show()` (batasi `petani` hanya ke profil `owner` miliknya sendiri atau owner pada kebun yang dapat diaksesnya).
2. **(Prioritas Tinggi — `SEC-02`)**: Pasang `throttle:api` pada route group `auth:sanctum` di `routes/api.php`.
3. **(Prioritas Tinggi — `SEC-03`)**: Buat middleware `EnsureUserIsActive` pada grup `auth:sanctum`, serta panggil `$user->tokens()->delete()` di `UserController::destroy()` (dan saat `is_active` diubah ke `false` di `update()`).
4. **(Prioritas Menengah — `SEC-04`, `SEC-05`, `SEC-06`, `SEC-07`)**: Filter atribut tersembunyi (`$record->makeHidden(...)` / exclude `password`) sebelum menulis `audit_logs` saat force delete/prune; clamp `per_page` pada `UserController` & `OrganizationController`; tambahkan `TerritoryScopeService` di `HarvestSeasonResource`; wajibkan `! empty($user->village_id)` untuk `pemerintah_desa` di `BlockController::store()`.
