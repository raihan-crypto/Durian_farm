# Phase 2 — Database Audit Report (`durian-farm-api`)

- **Tanggal Audit**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` @ `e1cd11c`
- **Metode**: Static inspection 100% file migration (`database/migrations/*.php`, 50 file) dan seluruh Eloquent Model (`app/Models/*.php`, 37 model). **Tidak ada eksekusi migration, rollback, seeding, atau perubahan MariaDB.**

---

## 1. Ringkasan Kuantitatif

| Metrik | Jumlah Terverifikasi | Bukti |
|---|---|---|
| Total file migration | `50` | `database/migrations/0001_01_01_000000` s/d `2026_11_23_051732` |
| Total tabel database | `45` (`37` domain + `8` framework/Sanctum) | `database/migrations/*.php` |
| Total Eloquent Models | `37` (pemetaan 1:1 dengan 37 tabel domain) | `app/Models/*.php` |
| Tabel domain dengan UUID PK (`CHAR(36)`) | `32` | `database/migrations/2026_11_18_050001..050035` |
| Tabel domain dengan Auto-Increment `BIGINT UNSIGNED` PK | `3` (`iot_telemetry`, `audit_logs`, `sync_logs`) | `050033`, `050036`, `050037` |
| Tabel domain dengan Composite PK (Pure Pivot) | `2` (`user_roles`, `role_permissions`) | `050005`, `050006` |
| Tabel domain dengan `SoftDeletes` (`deleted_at`) | `23` | `2026_11_22_000001_add_soft_deletes_to_tables.php:17-41` |
| Tabel domain tanpa `SoftDeletes` | `14` | RBAC (4), Pivots (3), Weather/IoT (4), QR/Audit/Sync (3) |
| Model menggunakan trait `Auditable` | `12` | `Block`, `BlockFarmer`, `Garden`, `GardenFarmer`, `GardenOwner`, `HarvestRecord`, `HarvestSeason`, `HarvestSession`, `Tree`, `TreeQrCode`, `User`, `Village` |

---

## 2. Inventarisasi Seluruh Tabel Database

### 2.1 Tabel Infrastruktur Framework & Sanctum (8 Tabel)

| Tabel | PK | Migration | Catatan |
|---|---|---|---|
| `password_reset_tokens` | `email` (VARCHAR) | `0001_01_01_000000` | `created_at` nullable |
| `sessions` | `id` (VARCHAR) | `0001_01_01_000000` | `user_id` UUID nullable indexed |
| `cache` | `key` (VARCHAR) | `0001_01_01_000001` | `expiration` indexed |
| `cache_locks` | `key` (VARCHAR) | `0001_01_01_000001` | `expiration` indexed |
| `jobs` | `id` (BIGINT AI) | `0001_01_01_000002` | `queue` indexed |
| `job_batches` | `id` (VARCHAR) | `0001_01_01_000002` | Laravel batch queue |
| `failed_jobs` | `id` (BIGINT AI) | `0001_01_01_000002` | `uuid` unique, composite index `(connection, queue, failed_at)` |
| `personal_access_tokens` | `id` (BIGINT AI) | `2026_11_18_062403` | `uuidMorphs('tokenable')`, `token(64)` unique, `expires_at` indexed |

### 2.2 Tabel Domain (37 Tabel — Termasuk Hasil 9 Migration Alter)

| # | Tabel | Model | PK | Timestamps | SoftDelete | Foreign Keys Utama | Unique / Composite Constraints |
|---|---|---|---|---|---|---|---|
| 1 | `organizations` | `Organization` | UUID | `created_at`, `updated_at` | Ya | — | — |
| 2 | `roles` | `Role` | UUID | `created_at`, `updated_at` | Tidak | — | `UNIQUE(name)` |
| 3 | `permissions` | `Permission` | UUID | `created_at`, `updated_at` | Tidak | — | `UNIQUE(name)` |
| 4 | `users` | `User` | UUID | `created_at`, `updated_at` | Ya | `organization_id -> organizations (set null)`, `village_id -> villages (set null)` | `UNIQUE(email)`, `IDX(organization_id, is_active)` |
| 5 | `user_roles` | `UserRole` | `(user_id, role_id)` | Tidak ada | Tidak | `user_id -> users (cascade)`, `role_id -> roles (cascade)` | `PK(user_id, role_id)`, `IDX(role_id)` |
| 6 | `role_permissions` | `RolePermission` | `(role_id, permission_id)` | Tidak ada | Tidak | `role_id -> roles (cascade)`, `permission_id -> permissions (cascade)` | `PK(role_id, permission_id)`, `IDX(permission_id)` |
| 7 | `owners` | `Owner` | UUID | `created_at`, `updated_at` | Ya | `user_id -> users (set null)` | — |
| 8 | `farmers` | `Farmer` | UUID | `created_at`, `updated_at` | Ya | `user_id -> users (set null)` | `IDX(user_id)` |
| 9 | `villages` | `Village` | UUID | `created_at`, `updated_at` | Ya | — | — (`village_code` belum unique di DB) |
| 10 | `blocks` | `Block` | UUID | `created_at`, `updated_at` | Ya | `village_id -> villages (cascade)`, `requested_by -> users (set null)` | `IDX(village_id)` (`block_code` belum unique di DB) |
| 11 | `gardens` | `Garden` | UUID | `created_at`, `updated_at` | Ya | `block_id -> blocks (cascade)` | `IDX(block_id)` (`garden_code` belum unique di DB) |
| 12 | `garden_owners` | `GardenOwner` | UUID | `created_at`, `updated_at` | Tidak | `garden_id -> gardens (cascade)`, `owner_id -> owners (cascade)` | `UNIQUE(garden_id, owner_id, start_date)` |
| 13 | `garden_farmers` | `GardenFarmer` | UUID | `created_at`, `updated_at` | Tidak | `garden_id -> gardens (cascade)`, `farmer_id -> farmers (cascade)` | `UNIQUE(garden_id, farmer_id, assignment_date)` |
| 14 | `block_farmers` | `BlockFarmer` | UUID | `created_at`, `updated_at` | Tidak | `block_id -> blocks (cascade)`, `farmer_id -> farmers (cascade)` | `UNIQUE(block_id, farmer_id, assignment_date)` |
| 15 | `durian_varieties` | `DurianVariety` | UUID | `created_at`, `updated_at` | Ya | — | `UNIQUE(name)`, `UNIQUE(code)`, `IDX(is_active)` |
| 16 | `trees` | `Tree` | UUID | `created_at`, `updated_at` | Ya | `garden_id -> gardens (cascade)`, `variety_id -> durian_varieties (set null)` | `UNIQUE(garden_id, tree_code)`, `UNIQUE(id, garden_id)`, `IDX(tree_identity_number)`, `IDX(garden_id, status)`, `IDX(garden_id, created_at)` |
| 17 | `tree_measurements` | `TreeMeasurement` | UUID | `created_at` only | Ya | `tree_id -> trees (cascade)`, `recorded_by -> users (set null)` | `IDX(tree_id, measured_at)`, `IDX(measured_at)` |
| 18 | `product_categories` | `ProductCategory` | UUID | `created_at`, `updated_at` | Ya | — | `UNIQUE(name)`, `IDX(is_active)` |
| 19 | `agricultural_products` | `AgriculturalProduct` | UUID | `created_at`, `updated_at` | Ya | `category_id -> product_categories (cascade)` | `IDX(category_id)`, `IDX(is_active)` |
| 20 | `fertilization_records` | `FertilizationRecord` | UUID | `created_at`, `updated_at` | Ya | `tree_id -> trees (cascade)`, `recorded_by -> users (set null)` | `IDX(tree_id, activity_date)`, `IDX(activity_date)` |
| 21 | `fertilization_items` | `FertilizationItem` | UUID | `created_at` only | Ya | `fertilization_record_id -> fertilization_records (cascade)`, `product_id -> agricultural_products (cascade)` | `IDX(fertilization_record_id)`, `IDX(product_id)` |
| 22 | `spraying_records` | `SprayingRecord` | UUID | `created_at`, `updated_at` | Ya | `tree_id -> trees (cascade)`, `recorded_by -> users (set null)` | `IDX(tree_id, activity_date)`, `IDX(activity_date)` |
| 23 | `spraying_items` | `SprayingItem` | UUID | `created_at` only | Ya | `spraying_record_id -> spraying_records (cascade)`, `product_id -> agricultural_products (cascade)` | `IDX(spraying_record_id)`, `IDX(product_id)` |
| 24 | `flowering_records` | `FloweringRecord` | UUID | `created_at` only | Ya | `tree_id -> trees (cascade)`, `recorded_by -> users (set null)` | `IDX(tree_id, flowering_date)`, `IDX(flowering_date, flowering_status)` |
| 25 | `fruit_development_records` | `FruitDevelopmentRecord` | UUID | `created_at` only | Ya | `tree_id -> trees (cascade)`, `recorded_by -> users (set null)` | `IDX(tree_id, observation_date)`, `IDX(observation_date, development_stage)` |
| 26 | `harvest_seasons` | `HarvestSeason` | UUID | `created_at`, `updated_at` | Ya | `garden_id -> gardens (cascade)` | `UNIQUE(id, garden_id)`, `IDX(garden_id, start_date)`, `IDX(garden_id, status)` |
| 27 | `harvest_sessions` | `HarvestSession` | UUID | `created_at`, `updated_at` | Ya | **Composite FK** `(season_id, garden_id) -> harvest_seasons(id, garden_id) (cascade)`, `garden_id -> gardens (cascade)`, `recorded_by -> users (set null)` | `UNIQUE(id, garden_id)`, `IDX(garden_id, harvest_date)` |
| 28 | `harvest_records` | `HarvestRecord` | UUID | `created_at`, `updated_at` | Ya | **Composite FKs** `(session_id, garden_id) -> harvest_sessions(id, garden_id) (cascade)` & `(tree_id, garden_id) -> trees(id, garden_id) (cascade)` | `UNIQUE(session_id, tree_id)`, `IDX(garden_id, created_at)` |
| 29 | `harvest_details` | `HarvestDetail` | UUID | `created_at` only | Ya | `harvest_record_id -> harvest_records (cascade)` | `IDX(harvest_record_id)` |
| 30 | `monitoring_areas` | `MonitoringArea` | UUID | `created_at`, `updated_at` | Tidak | `garden_id -> gardens (cascade)` | `IDX(garden_id)` |
| 31 | `weather_records` | `WeatherRecord` | UUID | `created_at` only | Tidak | `monitoring_area_id -> monitoring_areas (set null)`, `garden_id -> gardens (set null)` | `IDX(monitoring_area_id, recorded_at)`, `IDX(garden_id, recorded_at)` |
| 32 | `iot_devices` | `IotDevice` | UUID | `created_at`, `updated_at` | Tidak | `monitoring_area_id -> monitoring_areas (cascade)` | `UNIQUE(device_code)`, `IDX(monitoring_area_id)` |
| 33 | `iot_telemetry` | `IotTelemetry` | BIGINT AI | `created_at` only | Tidak | `device_id -> iot_devices (cascade)` | `IDX(device_id, recorded_at)` |
| 34 | `tree_qr_codes` | `TreeQrCode` | UUID | `created_at` only | Tidak | `tree_id -> trees (cascade)` | `UNIQUE(tree_id)`, `UNIQUE(qr_code)`, `UNIQUE(public_token)` |
| 35 | `activity_photos` | `ActivityPhoto` | UUID | `created_at` only | Ya | `uploaded_by -> users (set null)` (polimorfik tanpa DB FK) | `IDX(activity_type, activity_id)`, `IDX(activity_type, created_at)` |
| 36 | `audit_logs` | `AuditLog` | BIGINT AI | `created_at` only | Tidak | `user_id -> users (set null)` | `IDX(user_id)`, `IDX(created_at)`, `IDX(table_name, record_id)` |
| 37 | `sync_logs` | `SyncLog` | BIGINT AI | `created_at` only | Tidak | `user_id -> users (set null)` | `UNIQUE(client_transaction_id)`, `IDX(user_id)`, `IDX(sync_status)`, `IDX(entity_type, entity_id)` |

---

## 3. Kekuatan Integritas Data Terverifikasi

1. **Composite Foreign Key Cross-Garden Guard**: `harvest_sessions` dan `harvest_records` memakai composite FK `(season_id, garden_id)`, `(session_id, garden_id)`, dan `(tree_id, garden_id)` sehingga mustahil secara skema mengaitkan pohon dari kebun A ke sesi panen kebun B (`2026_11_18_050027`, `2026_11_18_050028`).
2. **Idempotent Additive Migrations**: Seluruh migration domain memakai guard `Schema::hasTable` / `Schema::hasColumn` untuk mencegah kegagalan pada database existing.
3. **Composite Performance Indexes**: Migration `2026_11_20_050001_add_performance_composite_indexes.php` menambahkan 11 index komposit/waktu pada tabel bervolume tinggi (`trees`, `harvest_records`, `harvest_seasons`, `fertilization_records`, `spraying_records`, `flowering_records`, `fruit_development_records`, `tree_measurements`, `activity_photos`, `users`).
4. **Strict `$fillable` pada seluruh 37 Model**: Tidak ada model yang memakai `$guarded = []`.

---

## 4. Gap & Risiko Database

| ID | Severity | Gap / Risiko | Bukti |
|---|---|---|---|
| `DB-01` | Medium | **Kolom kode wilayah & NIK pohon tidak berstatus `UNIQUE` di level DB**: `villages.village_code`, `blocks.block_code`, `gardens.garden_code`, dan `trees.tree_identity_number` hanya dijaga oleh aplikasi (`TerritoryCodeService`, `TreeIdentityNumberService`), berisiko race condition saat pembuatan konkuren. | `2026_11_22_000002_add_columns_for_roles_blocks_gardens_trees.php` |
| `DB-02` | Low-Medium | **Interaksi `SoftDeletes` dengan `UNIQUE` constraints**: Tabel `users(email)`, `trees(garden_id, tree_code)`, `durian_varieties(name, code)`, `product_categories(name)` memiliki `UNIQUE` biasa tanpa `deleted_at`; record yang masih di Trash Bin memblokir pembuatan ulang dengan nilai yang sama (perilaku ini disengaja untuk wilayah via `TerritoryDuplicateGuard`, namun perlu didokumentasikan jelas bagi semua entitas). | `2026_11_22_000001_add_soft_deletes_to_tables.php`, `050004`, `050015`, `050016`, `050018` |
| `DB-03` | Low | **`users` tidak memiliki kolom `remember_token` maupun `email_verified_at`**: `User::getRememberTokenName()` mengembalikan `''` (`User.php:128-131`) untuk kompatibilitas logout, namun `'remember_token'` masih tercantum di `User::$hidden`. | `2026_11_18_050004_create_users_table.php`, `app/Models/User.php:41-44, 128-131` |
| `DB-04` | Low | **Inkonsistensi tipe JSON/ENUM**: `weather_records.raw_data`, `iot_telemetry.additional_data`, `audit_logs.old_values`/`new_values` memakai `LONGTEXT` sedangkan `tree_qr_codes.public_fields` memakai `JSON`. Kolom `blocks.approval_status`, `gardens.status`, `gardens.ownership_type` memakai `VARCHAR(30)` tanpa DB check/enum. | `050031`, `050033`, `050036`, `143503`, `2026_11_22_000002`, `2026_11_23_051732` |
| `DB-05` | Informational | **Kondisi MariaDB live tidak diverifikasi langsung**: Audit menggunakan file migration & model sebagai sumber bukti utama; kesesuaian state tabel MariaDB live berstatus `NOT_VERIFIED` pada Phase 2. | Kebijakan Phase 2 Section 5 |

---

## 5. Rekomendasi Tindak Lanjut

1. Pertimbangkan menambahkan unique index atau database locking saat generate `tree_identity_number` dan kode wilayah bila konkurensi tinggi.
2. Sinkronkan dokumentasi `docs/database/ERD.md` dan `docs/database/DATA_DICTIONARY.md` berdasarkan 37 tabel domain terverifikasi ini.
3. Dokumentasikan perilaku `SoftDeletes` + `UNIQUE` agar klien Web/Mobile menampilkan pesan restore yang jelas.
