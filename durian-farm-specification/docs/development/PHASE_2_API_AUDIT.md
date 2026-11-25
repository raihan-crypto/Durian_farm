# Phase 2 — REST API Audit Report (`durian-farm-api`)

- **Tanggal Audit**: `2026-11-25`
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` @ `e1cd11c`
- **Sumber Bukti Utama**: `routes/api.php` (264 baris), `routes/web.php`, `bootstrap/app.php`, 32 API V1 Controllers (`app/Http/Controllers/Api/V1/*.php`), 28 Form Requests (`app/Http/Requests/Api/V1/*.php`), 26 API Resources (`app/Http/Resources/Api/V1/*.php`), `app/Traits/ApiResponse.php`, dan 3 Middleware (`app/Http/Middleware/*.php`).

---

## 1. Ringkasan Kuantitatif

| Metrik | Jumlah Terverifikasi | Bukti |
|---|---|---|
| API Versioning | Prefix `/api/v1` (single version `v1`) | `bootstrap/app.php:14`, `routes/api.php:37` |
| Total REST API Endpoints (`/api/v1`) | `150` endpoint | `routes/api.php:39-262` |
| Public / Non-Sanctum API Endpoints | `3` (`POST /auth/login`, `GET /public/trees/{token}`, `POST /iot/telemetry`) | `routes/api.php:39-48` |
| Authenticated (`auth:sanctum`) API Endpoints | `147` (`143` dengan `permission:*`, `4` hanya `auth:sanctum`) | `routes/api.php:51-263` |
| API Controllers | `32` | `app/Http/Controllers/Api/V1/*.php` |
| Form Request Classes | `28` | `app/Http/Requests/Api/V1/*.php` |
| API Resource Classes | `26` | `app/Http/Resources/Api/V1/*.php` |
| Web & Health Routes (non-Filament) | `3` (`GET /`, `GET /t/{token}`, `GET /up`) | `routes/web.php:6-12`, `bootstrap/app.php:16` |

---

## 2. Kontrak Standar Response, Pagination & Error Handling

### 2.1 Format Respons Standar (`app/Traits/ApiResponse.php`)
- **Success**:
  ```json
  { "success": true, "message": "Operasi berhasil", "data": { ... } }
  ```
  *(Key `data` dihilangkan apabila `$data === null`, `ApiResponse.php:21-23`)*
- **Error**:
  ```json
  { "success": false, "message": "Terjadi kesalahan", "errors": { ... } }
  ```
  *(Key `errors` dihilangkan apabila `$errors === null`, `ApiResponse.php:40-42`)*
- **Paginated List**:
  ```json
  {
    "success": true,
    "message": "...",
    "data": {
      "items": [...],
      "pagination": { "current_page": 1, "last_page": 1, "per_page": 15, "total": 0 }
    }
  }
  ```
- **Non-JSON Responses**:
  - `GET /api/v1/trees/{id}/qr-code/image` -> `image/svg+xml` atau `image/png`.
  - `GET /api/v1/reports/harvest/export` -> `text/csv; charset=UTF-8` (`Content-Disposition: attachment; filename="laporan-panen-durian.csv"`).

### 2.2 Exception & HTTP Status Codes
- `bootstrap/app.php:26-28`: Semua request ke `api/*` selalu di-render sebagai JSON (`shouldRenderJsonWhen`).
- Kode status yang digunakan secara aktual di codebase: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict` (`IdempotencyMiddleware.php:59`), `422 Unprocessable Entity`, `429 Too Many Requests`.
- **Catatan Inkonsistensi**: Laravel default `ValidationException` / `AuthenticationException` / `ThrottleRequestsException` mengembalikan format JSON standar Laravel (`{"message": "...", "errors": {...}}` tanpa key `"success": false`), sedangkan error yang ditangani manual oleh controller/middleware memakai `ApiResponse::errorResponse()` (dengan `"success": false`).

---

## 3. Inventarisasi Endpoint Aktual (`/api/v1`)

### 3.1 Public & Machine-to-Machine Endpoints (3 Endpoint)

| Method | Endpoint | Controller@Method | Middleware | Status |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/login` | `AuthController@login` | `throttle:auth-login` (10/min per email+IP) | `IMPLEMENTED` |
| `GET` | `/api/v1/public/trees/{token}` | `PublicTreeController@show` | `throttle:public-tree` (30/min per IP) | `IMPLEMENTED` |
| `POST` | `/api/v1/iot/telemetry` | `IotDeviceController@ingestTelemetry` | `throttle:iot-telemetry`, header `X-IoT-Ingest-Key` | `IMPLEMENTED` |

### 3.2 Authenticated Endpoints (`auth:sanctum`, 147 Endpoint)

| Grup / Modul | Jumlah | Prefix / Endpoint Utama | Controller | Permission Middleware | Territory Scope |
|---|---|---|---|---|---|
| Auth Session | `2` | `POST /auth/logout`, `GET /auth/me` | `AuthController` | *(none — hanya `auth:sanctum`)* | N/A |
| RBAC Read | `2` | `GET /roles`, `GET /permissions` | `RbacController` | `roles.view` | Tidak |
| Organizations | `5` | CRUD `/organizations` | `OrganizationController` | `organizations.view` / `organizations.manage` | Tidak |
| Users | `5` | CRUD `/users` (`DELETE` = deactivate `is_active=false`) | `UserController` | `users.view` / `users.manage` (+ `RoleHierarchyService`) | Tidak |
| My Assignments | `1` | `GET /my-assignments` | `FarmerController@myAssignments` | *(none — hanya `auth:sanctum`)* | Self (`farmerProfile`) |
| Villages | `5` | CRUD `/villages` | `VillageController` | `territory.view` / `territory.manage` | Ya (`TerritoryScopeService`) |
| Blocks & Approval & Farmers | `11` | CRUD `/blocks`, `POST /blocks/{id}/approve\|reject`, CRUD `/blocks/{id}/farmers` | `BlockController` | `territory.view`, `territory.manage`, `blocks.request`, `ownership.manage` | Ya |
| Gardens, Owners & Farmers | `13` | CRUD `/gardens`, CRUD `/gardens/{id}/owners`, CRUD `/gardens/{id}/farmers` | `GardenController` | `territory.view`, `gardens.manage`, `territory.manage`, `ownership.manage` | Ya |
| Owners | `5` | CRUD `/owners` | `OwnerController` | `ownership.view` / `ownership.manage` | **Tidak (GAP)** |
| Farmers | `5` | CRUD `/farmers` | `FarmerController` | `ownership.view` / `ownership.manage` | Ya |
| Durian Varieties | `7` | CRUD `/durian-varieties`, `POST\|DELETE /durian-varieties/{id}/photo` | `DurianVarietyController` | `trees.view` / `varieties.manage` | Tidak (master global) |
| Trees & History | `7` | `GET /trees/statuses`, CRUD `/trees`, `GET /trees/{id}/history` | `TreeController` | `trees.view` / `trees.manage` | Ya |
| Tree Measurements | `3` | `GET /trees/{id}/measurements`, `POST /tree-measurements`, `GET /tree-measurements/{id}` | `TreeMeasurementController` | `trees.view` / `trees.measure` | Ya |
| Tree Photos | `3` | `GET\|POST /trees/{id}/photos`, `DELETE /trees/{id}/photos/{photoId}` | `TreePhotoController` | `trees.view`, `trees.manage`, `trees.measure` | Ya |
| Tree QR Code | `5` | `GET /trees/qr-public-fields`, `GET\|PUT /trees/{id}/qr-code`, `POST .../regenerate`, `GET .../image` | `TreeQrCodeController` | `trees.view` / `trees.manage` | Ya |
| Product Categories | `5` | CRUD `/product-categories` | `ProductCategoryController` | `products.view` / `products.manage` | Tidak (master global) |
| Agricultural Products | `5` | CRUD `/agricultural-products` | `AgriculturalProductController` | `products.view` / `products.manage` | Tidak (master global) |
| Fertilization Records | `4` | `GET .../methods`, `GET\|POST /fertilization-records`, `GET .../{id}` | `FertilizationRecordController` | `activities.view` / `activities.record` | Ya |
| Spraying Records | `3` | `GET\|POST /spraying-records`, `GET .../{id}` | `SprayingRecordController` | `activities.view` / `activities.record` | Ya |
| Flowering Records | `4` | `GET .../statuses`, `GET\|POST /flowering-records`, `GET .../{id}` | `FloweringRecordController` | `activities.view` / `activities.record` | Ya |
| Fruit Dev Records | `4` | `GET .../stages`, `GET\|POST /fruit-development-records`, `GET .../{id}` | `FruitDevelopmentRecordController` | `activities.view` / `activities.record` | Ya |
| Activity Photos | `4` | `GET\|POST /activity-photos`, `GET\|DELETE /activity-photos/{id}` | `ActivityPhotoController` | `activities.view`, `activities.record`, `trees.manage`, `trees.measure` + `throttle:photo-upload` + `idempotent` (POST) | Ya (`ActivityTargetResolver`) |
| Harvest Seasons | `5` | CRUD `/harvest-seasons` | `HarvestSeasonController` | `harvest.view` / `harvest.manage` | Ya |
| Harvest Sessions | `5` | CRUD `/harvest-sessions` | `HarvestSessionController` | `harvest.view`, `harvest.manage`, `harvest.record` | Ya |
| Harvest Records | `4` | `GET\|POST /harvest-records`, `GET\|PUT /harvest-records/{id}` | `HarvestRecordController` | `harvest.view`, `harvest.record`, `harvest.manage` | Ya |
| Harvest Reports | `3` | `GET /reports/harvest/summary\|comparison\|export` | `HarvestReportController` | `reports.view`, `harvest.view`, `reports.export` | Ya |
| Offline Sync Engine | `5` | `GET /sync/bootstrap`, `GET /sync/changes`, `POST /sync/pull`, `POST /sync/push`, `GET /sync/logs` | `SyncController` | `sync.access` (+ `audit.view` untuk logs) + `throttle:sync-batch` + `idempotent` (POST push) | Ya |
| Dashboard Summary | `1` | `GET /dashboard/summary` | `DashboardController` | *(none — hanya `auth:sanctum`)* | Ya |
| Weather | `4` | `GET /weather`, `GET /weather/latest`, `GET /weather/forecast`, `POST /weather/fetch` | `WeatherController` | `territory.view` / `territory.manage` | Ya |
| Monitoring Areas | `5` | CRUD `/monitoring-areas` | `MonitoringAreaController` | `territory.view` / `territory.manage` | Ya |
| IoT Devices & Telemetry | `5` | `GET\|POST /iot-devices`, `GET\|PUT /iot-devices/{id}`, `GET /iot-devices/{id}/telemetry` | `IotDeviceController` | `territory.view` / `territory.manage` | Ya |
| Audit Logs | `2` | `GET /audit-logs`, `GET /audit-logs/{id}` | `AuditLogController` | `audit.view` | Tidak (super_admin only) |

---

## 4. Gap & Risiko REST API

| ID | Severity | Gap / Observasi | Bukti |
|---|---|---|---|
| `API-01` | Medium | **Rate limiter `throttle:api` tidak terpasang**: Didefinisikan di `AppServiceProvider.php:51-53` (120 req/min), namun tidak dipakai di `routes/api.php` atau `bootstrap/app.php`. 145 dari 150 endpoint API tidak memiliki rate limiting. | `AppServiceProvider.php:51-53`, `routes/api.php:51` |
| `API-02` | Low-Medium | **`per_page` tidak dibatasi batas atasnya di 2 controller**: `UserController.php:55` dan `OrganizationController.php:29` tidak menerapkan `min(max(..., 1), 100)` seperti 22 controller paginasi lainnya. | `UserController.php:55`, `OrganizationController.php:29` |
| `API-03` | Low | **Validasi inline di 4 controller**: `IotDeviceController`, `MonitoringAreaController`, `WeatherController`, dan `HarvestReportController` masih menggunakan inline `$request->validate()` alih-alih Form Request class terpisah. | `app/Http/Controllers/Api/V1/{IotDevice,MonitoringArea,Weather,HarvestReport}Controller.php` |
| `API-04` | Low | **Format JSON error berbeda antara exception Laravel vs `ApiResponse`**: `ValidationException` (422) dan `AuthenticationException` (401) default Laravel tidak menyertakan `"success": false`, berbeda dari `ApiResponse::errorResponse()`. | `bootstrap/app.php:25-28`, `app/Traits/ApiResponse.php:33-45` |
| `API-05` | Low | **Tidak ada endpoint `DELETE` untuk `iot-devices`** maupun endpoint `PUT`/`DELETE` untuk aktivitas lapangan & `tree-measurements` (disengaja append-only untuk riwayat, tetapi perlu dicatat eksplisit dalam kontrak API). | `routes/api.php:146-148, 176-196, 254-258` |

---

## 5. Rekomendasi Tindak Lanjut

1. Pasang `throttle:api` pada grup `auth:sanctum` di `routes/api.php` pada change request hardening berikutnya.
2. Tambahkan `min(max((int) $request->input('per_page', 15), 1), 100)` pada `UserController::index()` dan `OrganizationController::index()`.
3. Dokumentasikan seluruh 150 endpoint aktual ini ke `docs/api/API_CONTRACTS_V1.md` dan `docs/api/OFFLINE_SYNC_CONTRACT.md`.
