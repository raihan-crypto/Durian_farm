# Offline-First Mobile Sync Contract (`/api/v1/sync/*`)

- **Status**: `VERIFIED` (terhadap `SyncController.php`, `SyncEngineService.php`, `SyncPullRequest.php`, `SyncPushRequest.php`, `IdempotencyMiddleware.php` di `durian-farm-api` @ `e1cd11c`)
- **Tanggal Sinkronisasi**: `2026-11-25`

---

## 1. Endpoints Sinkronisasi

| Method | Path | Middleware | Fungsi |
|---|---|---|---|
| `GET` | `/api/v1/sync/bootstrap` | `auth:sanctum`, `permission:sync.access` | Snapshot awal master data & referensi sesuai cakupan wilayah user |
| `GET` | `/api/v1/sync/changes` | `auth:sanctum`, `permission:sync.access` | Delta pull perubahan aktif + tombstones soft delete |
| `POST` | `/api/v1/sync/pull` | `auth:sanctum`, `permission:sync.access` | Alias `POST` untuk delta pull (`SyncController@changes`) |
| `POST` | `/api/v1/sync/push` | `auth:sanctum`, `permission:sync.access`, `throttle:sync-batch`, `idempotent` | Batch push transaksi offline klien |
| `GET` | `/api/v1/sync/logs` | `auth:sanctum`, `permission:sync.access,audit.view` | Riwayat log sinkronisasi |

---

## 2. Bootstrap (`GET /api/v1/sync/bootstrap`)

Mengembalikan (`SyncEngineService.php:96-211`):
- `server_time` (ISO 8601), `user` (termasuk `roles` & `farmer` profile).
- `villages`, `blocks`, `gardens` (scoped `TerritoryScopeService`).
- `durian_varieties`, `product_categories`, `agricultural_products` (active only, cached 3600s).
- `trees` (scoped, termasuk `qr_token` yang bernilai `public_token` bila `is_active === true`, atau `null` bila non-aktif/tidak ada).
- `harvest_seasons` (status `planned`/`active`), `harvest_sessions` (maks 200 terbaru).
- `reference_options` (`tree_statuses`, `fertilization_methods`, `flowering_statuses`, `fruit_development_stages`).

---

## 3. Delta Pull (`GET /api/v1/sync/changes` & `POST /api/v1/sync/pull`)

- **Entitas Didukung (15 `PULLABLE_ENTITIES`, `SyncEngineService.php:56-72`)**: `villages`, `blocks`, `gardens`, `durian_varieties`, `product_categories`, `agricultural_products`, `trees`, `harvest_seasons`, `harvest_sessions`, `tree_measurements`, `fertilization_records`, `spraying_records`, `flowering_records`, `fruit_development_records`, `harvest_records`.
- **Parameter**: `since` (ISO timestamp, opsional), `entities` (array subset entitas, opsional), `limit` (`1..500`, default `200`), `cursor` (base64url encoded JSON, opsional).
- **Cursor Deterministik & Snapshot Upper Bound** (`SyncEngineService.php:220-396, 516-617`):
  - Urutan deterministik: `(timestampColumn ASC, id ASC)` untuk data aktif, dan `(deleted_at ASC, id ASC)` untuk soft-delete tombstones.
  - `snapshot_time` dikunci di cursor agar pagination stabil meski ada mutasi berjalan. Cursor korup atau `snapshot_time` di luar tahun `2000..2100` ditolak dengan HTTP `422`.
  - Output memuat `server_time`, `snapshot_time`, `since`, `changes`, `tombstones` (`[{id, deleted_at}]`), `deleted_ids`, `has_more`, `next_cursor`.

---

## 4. Batch Push (`POST /api/v1/sync/push`)

- **Entitas Didukung (7 `PUSHABLE_ENTITIES`, `SyncEngineService.php:41-49, 79-87`)**:
  - `tree_measurement` (`trees.measure`)
  - `fertilization`, `spraying`, `flowering`, `fruit_development` (`activities.record`)
  - `harvest_session`, `harvest_record` (`harvest.record`)
- **Mekanisme Idempotency & Conflict Detection** (`SyncEngineService.php:668-737`):
  1. Cek `sync_logs.client_transaction_id`: jika sudah `success`, kembalikan `status: "synced", duplicate: true` tanpa menulis ulang.
  2. Cek permission per `entity_type` dan cek `TerritoryScopeService::canAccessGarden()`.
  3. Jika UUID `entity_id` sudah ada di tabel target server -> kembalikan `status: "conflict"` beserta snapshot data server.
  4. Setiap operasi dieksekusi dalam DB transaction terpisah dan dicatat ke `sync_logs` (`success` / `conflict` / `failed`).
  5. Respons memuat `server_time`, `results[]`, dan `summary` (`total`, `synced`, `duplicates`, `conflicts`, `failed`).
