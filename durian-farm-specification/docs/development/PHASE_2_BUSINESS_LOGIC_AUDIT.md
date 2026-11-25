# Phase 2 — Business Logic Audit Report (`durian-farm-api`)

- **Tanggal Audit**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` @ `e1cd11c`
- **Prinsip**: `IMPLEMENTATION EVIDENCE FIRST — NO ASSUMPTION`

---

## 1. Scope & Metode Pemeriksaan

Audit Tahap B memverifikasi seluruh aktor, role, permission, modul bisnis, proses bisnis, business rules, validasi, serta siklus hidup (lifecycle) data langsung dari source code:
- Seeders RBAC: `database/seeders/RbacSeeder.php`, `database/seeders/RoleRedesignSeeder.php`.
- Domain Services: seluruh 11 service di `app/Services/`.
- Controllers & Form Requests: `app/Http/Controllers/Api/V1/*.php`, `app/Http/Requests/Api/V1/*.php`.
- Models & Observers/Hooks: `app/Models/*.php`, `app/Providers/AppServiceProvider.php`, `app/Traits/Auditable.php`.
- Filament Panel & Trash Bin: `app/Models/User.php`, `app/Filament/Pages/TrashBin.php`, `app/Console/Commands/PruneSoftDeletedRecordsCommand.php`.

---

## 2. Aktor, Role & Matriks Permission Aktual

Berdasarkan `database/seeders/RbacSeeder.php:16-154` dan `database/seeders/RoleRedesignSeeder.php:20-144`, sistem mendefinisikan **27 permissions** dan **5 role aktif** (ditambah **3 role legacy** untuk backward compatibility):

| Role | Status | Akses Filament (`/admin`) | Cakupan Wilayah (`TerritoryScopeService`) | Jumlah Permission | Bukti |
|---|---|---|---|---|---|
| `super_admin` | Aktif (Protected) | Ya (`User.php:142`) | Unrestricted (`null`) | 27 (semua + bypass) | `RbacSeeder.php:68-72`, `RoleHierarchyService.php:16-18` |
| `admin` | Aktif | Ya (`User.php:143`) | Unrestricted (`null`) | 24 (semua kecuali `roles.manage`, `organizations.manage`, `audit.view`) | `RbacSeeder.php:75-82` |
| `petani` | Aktif (Pengelola Kebun) | Ya (`User.php:144`) | Scoped ke kebun milik `ownerProfile` (`garden_owners` aktif) | 13 (`territory.view`, `gardens.manage`, `ownership.view`, `trees.view`, `trees.manage`, `trees.measure`, `activities.view`, `activities.record`, `harvest.view`, `harvest.record`, `products.view`, `reports.view`, `reports.export`) | `RbacSeeder.php:85-106`, `TerritoryScopeService.php:166-173` |
| `tenaga_kerja` | Aktif (Pekerja Lapangan / Mobile) | **Tidak** | Scoped ke kebun/blok yang ditugaskan aktif (`garden_farmers` + `block_farmers`) | 9 (`territory.view`, `trees.view`, `trees.measure`, `activities.record`, `activities.view`, `harvest.record`, `harvest.view`, `products.view`, `sync.access`) | `RbacSeeder.php:109-126`, `TerritoryScopeService.php:176-188` |
| `pemerintah_desa` | Aktif (Perangkat Desa) | Ya (`User.php:145`) | Scoped ke `users.village_id` beserta seluruh blok & kebun di desa tersebut | 3 (`territory.view`, `blocks.request`, `reports.view`) | `RbacSeeder.php:129-140`, `TerritoryScopeService.php:154-163` |
| `owner` | Legacy Fallback | Ya (`User.php:146`) | Sama dengan `petani` | 13 (sama dengan `petani`) | `RbacSeeder.php:152-153`, `RoleRedesignSeeder.php:75-83` |
| `farmer` | Legacy Fallback | Tidak | Sama dengan `tenaga_kerja` | 9 (sama dengan `tenaga_kerja`) | `RbacSeeder.php:149-150`, `RoleRedesignSeeder.php:121-129` |
| `plantation_manager` | Legacy (dihapus oleh `RoleRedesignSeeder`) | Ya (`User.php:147`) | Default fallback ke branch `farmerProfile` jika tidak punya `ownerProfile` | 13 (`RbacSeeder`) / dihapus (`RoleRedesignSeeder`) | `RbacSeeder.php:143-147`, `RoleRedesignSeeder.php:86-98` |

---

## 3. Modul Bisnis, Business Rules & Lifecycle Data

### 3.1 Hierarki Wilayah & Penomoran Otomatis (`IMPLEMENTED`)
- **Hierarki**: `Village` -> `Block` -> `Garden` -> `Tree`.
- **Format Kode Hierarkis** (`app/Services/TerritoryCodeService.php:14-18`, `app/Support/BanyumasRegionData.php`):
  - Desa (`village_code`): `[KodeKecamatan].[UrutDesa]` (contoh: `06.05`). Mengacu referensi Kabupaten Banyumas (`BanyumasRegionData`), dengan fallback urutan otomatis bila di luar referensi.
  - Blok (`block_code`): `[KodeDesa].[UrutBlok]` 2 digit (contoh: `06.05.01`).
  - Kebun (`garden_code`): `[UrutKebun]` 2 digit dalam blok (contoh: `02`).
  - NIK Pohon (`tree_identity_number`, `TreeIdentityNumberService.php:15-79`): `[KodeBlok].[KodeKebun]-[KodeVarietas max 4 alfanumerik]-[Urut 4 digit]` (contoh: `06.05.01.02-BWR-0001`).
- **Cascade Update**: Perubahan kode desa otomatis memicu propagasi ke `block_code` dan `tree_identity_number` (`TerritoryCodeService::cascadeVillage`, lines 96-126).
- **Duplicate Guard** (`app/Services/TerritoryDuplicateGuard.php:15-96`): Nama desa unik per kecamatan, nama blok unik per desa, nama kebun unik per blok (case-insensitive, trimmed), **termasuk memeriksa data di Trash Bin (`withTrashed()`)** agar pengguna melakukan restore daripada membuat duplikat.

### 3.2 Workflow Approval Blok oleh Pemerintah Desa (`IMPLEMENTED`)
- Bukti: `app/Http/Controllers/Api/V1/BlockController.php:76-106, 180-273`.
- **Lifecycle `approval_status` pada `blocks`**:
  1. `admin`/`super_admin` membuat blok -> langsung `approved`.
  2. `pemerintah_desa` membuat blok (`POST /blocks`) -> tersimpan dengan `approval_status = 'pending_addition'` dan `requested_by = $user->id`.
  3. `pemerintah_desa` menghapus blok (`DELETE /blocks/{id}`, syarat tidak ada kebun) -> mengubah `approval_status = 'pending_deletion'`, `requested_by = $user->id` (tidak langsung soft-delete).
  4. `admin`/`super_admin` memanggil `POST /blocks/{id}/approve`:
     - Jika `pending_deletion` -> blok di-soft-delete.
     - Selain itu -> `approval_status` menjadi `approved`.
  5. `admin`/`super_admin` memanggil `POST /blocks/{id}/reject`:
     - Jika `pending_addition` -> blok di-soft-delete (dibatalkan).
     - Selain itu (`pending_deletion`) -> `approval_status` dikembalikan ke `approved`.

### 3.3 Kepemilikan Multi-Owner & Penugasan Tenaga Kerja (`IMPLEMENTED`)
- **Multi-Owner Kebun** (`garden_owners`): Mendukung kepemilikan lebih dari satu `Owner` per kebun dengan `ownership_percentage`, `start_date`, `end_date`, serta klasifikasi `gardens.ownership_type` (`individual`, dll., default `'individual'`).
- **Penugasan Tenaga Kerja** (`garden_farmers` & `block_farmers`): Penugasan aktif dihitung bila `end_date IS NULL OR end_date >= TODAY` (`TerritoryScopeService.php:76-132`). Penugasan blok otomatis memberi akses ke seluruh kebun di dalam blok tersebut (`TerritoryScopeService.php:181-188`).
- **Dependency Guard Penghapusan**: `Village`, `Block`, `Garden`, `Owner`, `Farmer` tidak boleh dihapus jika masih memiliki child/relasi aktif (dicek di Controller `destroy()` dan `TrashBin`/`PruneSoftDeletedRecordsCommand`).

### 3.4 Manajemen Pohon, Pengukuran Historis & Status (`IMPLEMENTED`)
- **Status Pohon** (`2026_11_18_143502_extend_status_enum_on_trees_table.php:14`): `active`, `inactive`, `unproductive`, `sick`, `monitoring`, `dead`, `removed`.
- **Pengukuran Historis** (`tree_measurements`): Bersifat append-only (hanya `indexByTree`, `store`, `show` di API; tanpa `update`/`delete`). Minimal salah satu dari `diameter_cm`, `height_m`, atau `canopy_width_m` wajib diisi (> 0).

### 3.5 Aktivitas Perkebunan & Produk Pertanian (`IMPLEMENTED`)
- **Master Produk**: `product_categories` -> `agricultural_products` (mendukung flag `is_active` dan cache master data 1 jam dengan auto-invalidation di `AppServiceProvider.php:100-108`).
- **4 Jenis Aktivitas**:
  1. **Pemupukan** (`fertilization_records` + `fertilization_items`): metode `tabur`, `kocor`, `semprot_daun`, `lainnya` (`config/durian.php:65-70`).
  2. **Penyemprotan** (`spraying_records` + `spraying_items`): `spraying_method` string bebas + multi-item produk.
  3. **Pembungaan** (`flowering_records`): status `mulai`, `berbunga`, `selesai` (`config/durian.php:72-76`).
  4. **Perkembangan Buah** (`fruit_development_records`): tahap `pentil`, `pembesaran`, `pematangan`, `siap_panen`, `lainnya` (`config/durian.php:78-84`).
- Seluruh 4 aktivitas di API bersifat **append-only** (hanya `index`, `store`, `show`; tidak ada endpoint `PUT`/`DELETE` di `routes/api.php:176-196`).

### 3.6 Dokumentasi Foto Polimorfik (`IMPLEMENTED`)
- Bukti: `ActivityTargetResolver.php:22-31`, `PhotoStorageService.php:47-194`.
- Mendukung 8 `activity_type`: `tree`, `tree_measurement`, `fertilization`, `spraying`, `flowering`, `fruit_development`, `harvest`, `harvest_session`.
- **Optimasi Media**: Resize maks `1920px`, konversi WebP kualitas `82` (fallback JPEG `85` jika GD tanpa WebP), serta pembuatan thumbnail `300x300` (`thumb_<uuid>.webp`).

### 3.7 Manajemen Panen & Pelaporan Produktivitas (`IMPLEMENTED`)
- **Hierarki Panen**: `HarvestSeason` (`planned`, `active`, `completed`) -> `HarvestSession` (per kebun & tanggal) -> `HarvestRecord` (unik per `(session_id, tree_id)` dan terikat composite FK ke `garden_id` yang sama) -> `HarvestDetail` (rincian per `fruit_grade`).
- **Pelaporan** (`HarvestReportController.php:23-240`):
  - Summary multi-dimensi (`group_by`: `tree`, `garden`, `block`, `village`, `variety`, `season`, `session`) + breakdown per grade.
  - Perbandingan lintas periode (`comparison`).
  - Export CSV (`export`) dengan sanitasi formula injection (`sanitizeCsvCell`).

### 3.8 QR Code Pohon & Halaman Publik Privacy-Safe (`IMPLEMENTED`)
- Bukti: `TreeQrCodeService.php`, `PublicTreePresenter.php`, `config/durian.php:16-44`.
- Token acak 40 karakter alfanumerik (`[A-Za-z0-9]{40}`), URL publik `{APP_URL}/t/{token}`, render SVG/PNG via `endroid/qr-code`.
- **Regenerate** langsung membatalkan token lama.
- **Privacy Filter**: Hanya field yang diizinkan (`available_fields` ∩ `public_fields`, default 6 field: `tree_code`, `tree_name`, `variety`, `garden`, `general_location`, `photos`) yang ditampilkan. Data pemilik, petani, telepon, akun, koordinat presisi, dan UUID internal **tidak pernah diekspos**.

### 3.9 Offline-First Mobile Sync Engine (`IMPLEMENTED`)
- Bukti: `SyncEngineService.php:41-1189`.
- **Bootstrap**: Snapshot awal 9 koleksi (termasuk `qr_token` pohon aktif & `reference_options`), ter-scope oleh `TerritoryScopeService`.
- **Delta Pull (`GET /sync/changes` & `POST /sync/pull`)**: Mendukung 15 entitas (`PULLABLE_ENTITIES`), deterministik berdasarkan `(timestamp, id)` dengan base64url cursor pagination (`limit` 1–500, default 200), `snapshot_time` upper bound, serta soft-delete `tombstones` / `deleted_ids`.
- **Batch Push (`POST /sync/push`)**: Mendukung 7 entitas (`PUSHABLE_ENTITIES`: `tree_measurement`, `fertilization`, `spraying`, `flowering`, `fruit_development`, `harvest_session`, `harvest_record`). Setiap operasi diproses dalam DB transaction terpisah dengan idempotency berbasis `sync_logs.client_transaction_id`, cek permission per entitas, cek `TerritoryScopeService`, dan deteksi konflik jika UUID entitas sudah ada di server (mengembalikan status `conflict` + data server).

### 3.10 Cuaca, Fondasi IoT, Audit Trail & Retensi Soft-Delete (`IMPLEMENTED`)
- **Cuaca**: Integrasi Open-Meteo (`WeatherService.php`), cache TTL default 30 menit, sinkronisasi terjadwal per jam via `FetchGardenWeatherJob` (`routes/console.php:11`).
- **IoT Foundation**: Registrasi `monitoring_areas` & `iot_devices` + endpoint ingest telemetri (`POST /api/v1/iot/telemetry`) berbasis `X-IoT-Ingest-Key` (memperbarui `last_seen_at`, menolak device non-`active`).
- **Audit Trail**: Trait `Auditable` mencatat `created`, `updated`, `deleted` pada 12 model inti (`Block`, `BlockFarmer`, `Garden`, `GardenFarmer`, `GardenOwner`, `HarvestRecord`, `HarvestSeason`, `HarvestSession`, `Tree`, `TreeQrCode`, `User`, `Village`).
- **Retensi Soft-Delete**: 23 entitas mendukung soft delete; `durian:prune-soft-deleted` berjalan harian dengan retensi default 30 hari, dependency guard, snapshot ke `audit_logs`, dan pembersihan file media fisik pasca-commit.

---

## 4. Gap dan Risiko Business Logic

| ID | Status | Gap / Observasi | Bukti |
|---|---|---|---|
| `BIZ-01` | `PARTIALLY_IMPLEMENTED` | `Auditable` trait hanya terpasang pada 12 dari 37 model. Aktivitas lapangan (`FertilizationRecord`, `SprayingRecord`, `FloweringRecord`, `FruitDevelopmentRecord`, `TreeMeasurement`, `ActivityPhoto`) serta `Owner`, `Farmer`, `Organization`, `DurianVariety`, `AgriculturalProduct`, `ProductCategory` tidak otomatis menulis `audit_logs` saat mutasi biasa. | `app/Models/*.php` |
| `BIZ-02` | `PARTIALLY_IMPLEMENTED` | `TrashBin::ALLOWED_MODELS` (`app/Filament/Pages/TrashBin.php:117-129`) hanya mencakup 11 model, padahal ada 23 tabel dengan `SoftDeletes` (entitas aktivitas & panen tidak muncul di UI Trash Bin, meski tetap di-prune oleh `durian:prune-soft-deleted`). | `TrashBin.php:117-129` vs `PruneSoftDeletedRecordsCommand.php:60-84` |
| `BIZ-03` | `PARTIALLY_IMPLEMENTED` | Peran `petani` memiliki `trees.manage` dan `gardens.manage`, tetapi tidak memiliki `sync.access` di `RbacSeeder.php:90-104`, sehingga hanya `tenaga_kerja`, `admin`, dan `super_admin` yang dapat menggunakan Sync API mobile. | `RbacSeeder.php:89-126` |
| `BIZ-04` | `NOT_IMPLEMENTED` | Tidak ada workflow notifikasi (email/push/database notification) ketika `pemerintah_desa` mengajukan penambahan/penghapusan blok atau saat admin menyetujui/menolak permohonan blok. | `BlockController.php:76-106, 220-273`, absennya `app/Notifications/` |
| `BIZ-05` | `PARTIALLY_IMPLEMENTED` | Role legacy (`owner`, `farmer`, `plantation_manager`) masih dibuat oleh `RbacSeeder.php:143-153` dan diakui di `User::canAccessPanel()` (`User.php:146-147`), sementara `RoleRedesignSeeder.php:86-98` menghapus `plantation_manager`. Perlu konsistensi dokumentasi transisi role. | `RbacSeeder.php:142-153`, `RoleRedesignSeeder.php:74-129` |

---

## 5. Rekomendasi Tindak Lanjut

1. Klarifikasi apakah `petani` memang sengaja tidak diberi `sync.access` atau perlu mengakses aplikasi mobile offline.
2. Pertimbangkan memperluas cakupan `TrashBin::ALLOWED_MODELS` atau mendokumentasikan secara eksplisit bahwa entitas transaksi panen/aktivitas hanya di-prune otomatis tanpa UI restore manual.
3. Pertimbangkan menambahkan `Auditable` pada `Owner`, `Farmer`, `DurianVariety`, dan `AgriculturalProduct` jika kepatuhan audit master data diperlukan.
