# Phase 2 — Baseline Audit Report (`durian-farm-api`)

- **Tanggal Audit**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api`
- **Branch / Commit Baseline**: `main` @ `e1cd11c2f7d1ba37e30be8012f86de53988dddea` (`e1cd11c`)
- **Specification Repository**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-specification` (`SPEC_VERSION`: `0.1.0-foundation`, commit `78490056cf901e693af03d84ded7210ba5143fce`)
- **Mode Audit**: Read-Only Static Inspection (`IMPLEMENTATION EVIDENCE FIRST — NO ASSUMPTION`)

---

## 1. Scope Audit

Audit Tahap A mencakup pemeriksaan menyeluruh terhadap baseline teknis repository `durian-farm-api`:
- Verifikasi kondisi Git dan struktur direktori/file.
- Versi PHP, Laravel, dan seluruh dependency terpasang (`composer.json`, `composer.lock`, `package.json`).
- Konfigurasi aplikasi (`bootstrap/`, `config/`, `.env.example` — **tanpa membaca `.env`**).
- Arsitektur aplikasi dan pemetaan modul domain.
- Inventarisasi seluruh komponen (`Models`, `Controllers`, `Form Requests`, `API Resources`, `Services`, `Middleware`, `Jobs`, `Console Commands`, `Filament Resources/Pages/Widgets`, `Traits`, `Migrations`, `Seeders`, `Tests`, serta subfolder `mobile/`).

---

## 2. Metode Pemeriksaan

1. Verifikasi status Git (`git status`, `git rev-parse HEAD`) pada kedua repository.
2. Inspeksi `php -v`, `composer.json`, `composer.lock`, `package.json`, dan `.env.example`.
3. Inventarisasi rekursif direktori `app/`, `bootstrap/`, `config/`, `database/`, `routes/`, `resources/`, `tests/`, dan root `mobile/`.
4. Pembacaan langsung `bootstrap/app.php`, `bootstrap/providers.php`, `app/Providers/AppServiceProvider.php`, `app/Providers/Filament/AdminPanelProvider.php`, `config/durian.php`, `config/sanctum.php`, `config/auth.php`, `config/filesystems.php`, `routes/web.php`, `routes/api.php`, dan `routes/console.php`.

---

## 3. Temuan Baseline & Bukti Implementasi

### 3.1 Runtime & Versi Framework

| Komponen | Versi Terverifikasi | Bukti |
|---|---|---|
| PHP (CLI) | `8.3.14` (constraint `^8.3`) | `php -v`, `composer.json:9` |
| Laravel Framework | `v13.43.0` (constraint `^13.17`) | `composer.lock`, `composer.json:12` |
| Filament Admin Panel | `v5.11.4` (constraint `^5.11`) | `composer.lock`, `composer.json:11` |
| Laravel Sanctum | `v4.5.0` (constraint `^4.5`) | `composer.lock`, `composer.json:13` |
| Endroid QR Code | `6.0.9` (constraint `^6.0`) | `composer.lock`, `composer.json:10` |
| PHPUnit | `12.5.44` (constraint `^12.5.12`) | `composer.lock`, `composer.json:24` |
| Laravel Pint | `v1.32.3` (constraint `^1.27`) | `composer.lock`, `composer.json:21` |
| Laravel Boost | `v2.10.4` (constraint `^2.10`) | `composer.lock`, `composer.json:18` |
| Frontend Build | Vite `^8.0.0`, Tailwind CSS `^4.0.0`, `laravel-vite-plugin` `^3.1` | `package.json:9-15` |

### 3.2 Arsitektur Aplikasi

`durian-farm-api` menerapkan arsitektur **Monolithic Modular Laravel 13** dengan 4 permukaan akses dalam satu codebase:
1. **REST API `/api/v1`** (`routes/api.php`, 32 controller di `app/Http/Controllers/Api/V1/`, 150 endpoint) — autentikasi Laravel Sanctum Bearer token + Custom Eloquent RBAC.
2. **Admin Web Panel `/admin`** (`app/Providers/Filament/AdminPanelProvider.php`) — Filament 5 dengan 22 Resource, 1 Custom Page (`TrashBin`), dan 3 Custom Widgets + `AccountWidget`, dibagi ke 5 grup navigasi (`Wilayah & Kepemilikan`, `Pohon & Varietas`, `Produk & Aktivitas`, `Panen`, `Sistem & Audit`).
3. **Public Tree Web Page `/t/{token}`** (`routes/web.php:10-12`, `app/Http/Controllers/PublicTreePageController.php`, `resources/views/public/tree.blade.php`) — halaman publik tanpa login berbasis token QR acak 40 karakter.
4. **Embedded Mobile App (`mobile/`)** — proyek Flutter offline-first (`mobile/pubspec.yaml`, `mobile/lib/`, `mobile/android/`, `mobile/ios/`, `mobile/test/`) yang masih berada di dalam repository `durian-farm-api` (belum diekstrak ke `durian-farm-mobile`).

**Pola Desain Aktual**:
- **Service Layer**: `IMPLEMENTED` — 11 domain service di `app/Services/`.
- **Repository Pattern (`app/Repositories/`)**: `NOT_IMPLEMENTED` — akses data menggunakan Eloquent Model dan `DB::table()` langsung di Controller/Service.
- **Laravel Policies (`app/Policies/`)**: `NOT_IMPLEMENTED` — otorisasi ditangani melalui route middleware (`CheckPermission`, `CheckRole`), `RoleHierarchyService`, `TerritoryScopeService`, dan static methods pada Filament Resources.
- **Events / Listeners / Notifications (`app/Events/`, `app/Listeners/`, `app/Notifications/`)**: `NOT_IMPLEMENTED` — event model (invalidation cache master data & dashboard, serta audit trail) didaftarkan langsung pada `AppServiceProvider::boot()` (`app/Providers/AppServiceProvider.php:100-127`) dan trait `Auditable` (`app/Traits/Auditable.php:23-46`).
- **Exception Rendering API**: `IMPLEMENTED` — `bootstrap/app.php:26-28` memaksa respons JSON untuk semua request `api/*` atau `expectsJson()`.

### 3.3 Inventarisasi Komponen Backend

| Kategori Komponen | Jumlah | Lokasi & Daftar Ringkas | Status |
|---|---|---|---|
| Eloquent Models | `37` | `app/Models/*.php` (37 domain models) | `IMPLEMENTED` |
| API V1 Controllers | `32` | `app/Http/Controllers/Api/V1/*.php` | `IMPLEMENTED` |
| Web/Base Controllers | `2` | `Controller.php`, `PublicTreePageController.php` | `IMPLEMENTED` |
| Form Requests (API V1) | `28` | `app/Http/Requests/Api/V1/*.php` | `IMPLEMENTED` |
| API Resources (API V1) | `26` | `app/Http/Resources/Api/V1/*.php` | `IMPLEMENTED` |
| Custom Middleware | `3` | `CheckPermission`, `CheckRole`, `IdempotencyMiddleware` (`bootstrap/app.php:19-23`) | `IMPLEMENTED` |
| Domain Services | `11` | `ActivityTargetResolver`, `PhotoStorageService`, `PublicTreePresenter`, `RoleHierarchyService`, `SyncEngineService`, `TerritoryCodeService`, `TerritoryDuplicateGuard`, `TerritoryScopeService`, `TreeIdentityNumberService`, `TreeQrCodeService`, `WeatherService` | `IMPLEMENTED` |
| Support Classes | `1` | `app/Support/BanyumasRegionData.php` | `IMPLEMENTED` |
| Traits | `2` | `app/Traits/ApiResponse.php`, `app/Traits/Auditable.php` | `IMPLEMENTED` |
| Queued Jobs | `1` | `app/Jobs/FetchGardenWeatherJob.php` (`tries=3`, `backoff=30`) | `IMPLEMENTED` |
| Console Commands | `4` | `GenerateTreeQrCommand`, `PruneSoftDeletedRecordsCommand`, `RegenerateTerritoryCodesCommand`, `SyncWeatherCommand` | `IMPLEMENTED` |
| Scheduled Tasks | `3` | `routes/console.php:11-13` (`durian:sync-weather` hourly, `durian:prune-soft-deleted` daily, `sanctum:prune-expired --hours=24` daily) | `IMPLEMENTED` |
| Filament Resources | `22` | `app/Filament/Resources/*/*Resource.php` | `IMPLEMENTED` |
| Filament Custom Pages | `1` | `app/Filament/Pages/TrashBin.php` (+ default `Dashboard`) | `IMPLEMENTED` |
| Filament Custom Widgets | `3` | `PlantationStatsOverview`, `HarvestTrendChart`, `LatestHarvestRecordsWidget` (+ `AccountWidget`) | `IMPLEMENTED` |
| Blade Views | `10` | `resources/views/public/` (2), `resources/views/filament/` (7), `welcome.blade.php` (1) | `IMPLEMENTED` |
| Database Migrations | `50` | `database/migrations/*.php` (45 tabel total: 37 domain + 8 framework/Sanctum) | `IMPLEMENTED` |
| Database Seeders | `5` | `DatabaseSeeder`, `DefaultAdminSeeder`, `RbacSeeder`, `RoleAccountsSeeder`, `RoleRedesignSeeder` | `IMPLEMENTED` |
| Automated Test Files | `33` | 31 Feature tests (`tests/Feature/*.php`) + 2 Unit tests (`tests/Unit/*.php`) | `IMPLEMENTED` |

### 3.4 Modul Domain Teridentifikasi (12 Modul)

1. **Authentication & Session Management** (`AuthController`, Sanctum, `config/sanctum.php`).
2. **User, Organization & Custom RBAC** (`UserController`, `OrganizationController`, `RbacController`, `RoleHierarchyService`, `RbacSeeder`, `RoleRedesignSeeder`).
3. **Territory Hierarchy & Duplicate/Code Governance** (`VillageController`, `BlockController`, `GardenController`, `TerritoryCodeService`, `TerritoryDuplicateGuard`, `TerritoryScopeService`, `BanyumasRegionData`).
4. **Ownership & Field Worker Assignment** (`OwnerController`, `FarmerController`, `GardenOwner`, `GardenFarmer`, `BlockFarmer`).
5. **Durian Varieties & Tree Registry** (`DurianVarietyController`, `TreeController`, `TreeMeasurementController`, `TreeIdentityNumberService`).
6. **Tree QR Code & Public Tree Information** (`TreeQrCodeController`, `PublicTreeController`, `PublicTreePageController`, `TreeQrCodeService`, `PublicTreePresenter`).
7. **Agricultural Products Catalog** (`ProductCategoryController`, `AgriculturalProductController`).
8. **Plantation Activities** (`FertilizationRecordController`, `SprayingRecordController`, `FloweringRecordController`, `FruitDevelopmentRecordController`).
9. **Centralized Polymorphic Activity & Tree Media** (`ActivityPhotoController`, `TreePhotoController`, `ActivityTargetResolver`, `PhotoStorageService`).
10. **Harvest Management & Productivity Analytics** (`HarvestSeasonController`, `HarvestSessionController`, `HarvestRecordController`, `HarvestReportController`, `DashboardController`).
11. **Offline-First Mobile Synchronization Engine** (`SyncController`, `SyncEngineService`, `IdempotencyMiddleware`, `SyncLog`).
12. **Weather Integration, IoT Foundation, Audit Trail & Soft-Delete Lifecycle** (`WeatherController`, `WeatherService`, `FetchGardenWeatherJob`, `MonitoringAreaController`, `IotDeviceController`, `AuditLogController`, `Auditable`, `TrashBin`, `PruneSoftDeletedRecordsCommand`).

### 3.5 Konfigurasi Environment (Tanpa Membaca Secret)

Berdasarkan `.env.example` dan `config/durian.php`, `config/sanctum.php`, `config/filesystems.php`:
- **Database default template**: `.env.example:23` masih mencantumkan `DB_CONNECTION=sqlite` (dengan baris MySQL/MariaDB di-comment), sementara lingkungan baseline produksi/lokal menggunakan MariaDB (`mysql` driver) — kondisi nilai runtime `.env` berstatus `NOT_VERIFIED` karena `.env` dilarang dibaca.
- **Konfigurasi kustom (`config/durian.php`)**: tidak terdokumentasi di `.env.example` (env keys yang dipakai aplikasi namun belum tercantum di `.env.example`: `PUBLIC_TREE_RATE_LIMIT`, `DURIAN_UPLOAD_DISK`, `DURIAN_UPLOAD_MAX_KB`, `WEATHER_PROVIDER`, `WEATHER_API_BASE_URL`, `WEATHER_CACHE_TTL_MINUTES`, `WEATHER_TIMEOUT_SECONDS`, `IOT_INGEST_KEY`, `IOT_INGEST_RATE_LIMIT`, `IOT_INGEST_IP_RATE_LIMIT`, `IOT_AUTH_FAILURE_LIMIT`, `SANCTUM_EXPIRATION`, `SANCTUM_TOKEN_PREFIX`).
- **Keberadaan file `.env.save`**: ditemukan file `.env.save` di root `durian-farm-api` (tidak dibaca).

---

## 4. Gap dan Risiko Baseline

| ID | Kategori | Gap / Risiko | Bukti |
|---|---|---|---|
| `BASE-01` | Config Hygiene | Variabel environment kustom (`config/durian.php` dan `SANCTUM_EXPIRATION`) belum tercantum di `.env.example`, menyulitkan onboarding environment baru. | `.env.example`, `config/durian.php:41,53-54,94-97,107-110`, `config/sanctum.php:55` |
| `BASE-02` | Repo Hygiene | File `.env.save` ada di root `durian-farm-api` (perlu dipastikan ter-ignore dan dihapus secara aman oleh maintainer jika tidak diperlukan). | Root listing `durian-farm-api` |
| `BASE-03` | Architecture | Folder `mobile/` (Flutter) masih menyatu di `durian-farm-api`, sedangkan target ekosistem memisahkan `durian-farm-mobile`. | `durian-farm-api/mobile/pubspec.yaml` |
| `BASE-04` | Versioning | `durian-farm-api` belum memiliki file metadata versi sinkronisasi terhadap `SPEC_VERSION` (`durian-farm-specification`). | Root `durian-farm-api` |
| `BASE-05` | Runtime Verification | Eksekusi test suite (`php artisan test`) dan inspeksi MariaDB live tidak dijalankan pada Phase 2 demi kepatuhan aturan read-only & tidak menyentuh `.env`/DB; status runtime test suite pada saat audit adalah `NOT_VERIFIED`. | Kebijakan Phase 2 Section 5 & 9 |

---

## 5. Rekomendasi Tindak Lanjut

1. Tambahkan seluruh env keys non-secret dari `config/durian.php` dan `config/sanctum.php` ke `.env.example` dengan nilai default aman (dalam change request backend terpisah).
2. Evaluasi penghapusan `.env.save` oleh maintainer dan pastikan `.gitignore` memblokir `.env.*` kecuali `.env.example`.
3. Pertimbangkan menambahkan metadata referensi `SPEC_VERSION` pada `durian-farm-api` pada fase sinkronisasi lintas repo berikutnya.
