# System Architecture (`durian-farm-api`)

- **Status**: `VERIFIED` (terhadap `durian-farm-api` @ `e1cd11c`)
- **Tanggal Sinkronisasi**: `2026-11-25`

---

## 1. Diagram Arsitektur Aktual

```mermaid
flowchart TB
    subgraph Clients["Klien & Permukaan Akses"]
        MOB["Flutter Mobile App\n(Offline-First SQLite)\n[durian-farm-api/mobile/]"]
        ADMIN["Browser Admin / Petani / Desa\n(Filament 5 /admin)"]
        PUB["Pengunjung Publik\n(Scan QR /t/{token})"]
        IOT["Perangkat IoT / MQTT Bridge\n(X-IoT-Ingest-Key)"]
    end

    subgraph Backend["durian-farm-api (Laravel 13 + PHP 8.3)"]
        API["REST API /api/v1\n32 Controllers | 150 Endpoints\nSanctum + CheckPermission + Idempotency"]
        FIL["Filament 5 Admin Panel\n22 Resources | TrashBin | 3 Widgets"]
        WEB["PublicTreePageController\nBlade Privacy-Safe View"]
        SVC["11 Domain Services\nTerritoryScope | RoleHierarchy | SyncEngine\nTerritoryCode | TreeNIK | PhotoStorage | Weather | QR"]
        SCH["Scheduler & Queue\nFetchGardenWeatherJob\nPruneSoftDeleted | SanctumPrune"]
    end

    subgraph Infra["Penyimpanan & Layanan Eksternal"]
        DB[("MariaDB\n37 Tabel Domain + 8 Infra")]
        CACHE[("Cache / Locks\nMaster Data, Forecast, Idempotency")]
        FS[("Filesystem Disk (public)\nWebP Photos & Thumbnails")]
        OM["Open-Meteo Weather API"]
    end

    MOB -->|"Bearer Token + JSON"| API
    IOT -->|"X-IoT-Ingest-Key"| API
    ADMIN -->|"Session + CSRF"| FIL
    PUB -->|"HTTPS GET"| WEB
    API --> SVC
    FIL --> SVC
    WEB --> SVC
    SCH --> SVC
    SVC --> DB
    SVC --> CACHE
    SVC --> FS
    SVC -->|"HTTP GET (timeout 10s, retry 2)"| OM
```

---

## 2. Komponen Operasional Terverifikasi

### 2.1 Caching & Invalidation (`AppServiceProvider.php:100-127`, `WeatherService.php`, `IdempotencyMiddleware.php`)
- **Master Data Cache** (TTL 3600s, auto-invalidated pada model `saved`/`deleted`):
  - `durian:master:varieties:active`
  - `durian:master:categories:active`
  - `durian:master:products:active`
- **Dashboard Mutation Timestamp** (TTL 86400s): `org:{orgId}:last_mutation_time` dan `org:global:last_mutation_time` diperbarui saat mutasi pada `Tree`, `HarvestRecord`, `FertilizationRecord`, `SprayingRecord`, `FloweringRecord`, `FruitDevelopmentRecord`, `TreeMeasurement`.
- **Weather Forecast Cache**: `weather:forecast:{lat}:{lon}:{days}` (TTL `WEATHER_CACHE_TTL_MINUTES`, default 30 menit).
- **Idempotency & Deduplication**: `idempotency:{userId}:{key}` (TTL 300s), lock `idempotency_lock:{userId}:{key}` (10s), `rapid_dedup:{userId}:{hash}` (2s).

### 2.2 Queue & Scheduled Tasks (`routes/console.php:11-13`, `app/Jobs/FetchGardenWeatherJob.php`)
- `durian:sync-weather` — setiap jam (`hourly()->withoutOverlapping()`), men-dispatch `FetchGardenWeatherJob` (`tries = 3`, `backoff = 30s`).
- `durian:prune-soft-deleted` — harian (`daily()`), membersihkan 23 entitas soft-deleted berusia > 30 hari secara aman dengan dependency guard & audit snapshot.
- `sanctum:prune-expired --hours=24` — harian (`daily()`).

### 2.3 Media Pipeline (`app/Services/PhotoStorageService.php`)
- Disk default `public` (`storage/app/public`, symlink ke `public/storage`).
- Gambar di-decode via PHP GD, di-resize maks `1920px`, dikonversi ke WebP (`quality=82`, fallback JPEG `85`), dan dibuat thumbnail `300x300` (`thumb_<uuid>.webp`).

### 2.4 Pola Arsitektur yang Belum / Tidak Digunakan
- `app/Repositories/`: `NOT_IMPLEMENTED` (Eloquent/Query Builder langsung).
- `app/Policies/`: `NOT_IMPLEMENTED` (RBAC middleware + `RoleHierarchyService` + `TerritoryScopeService` + Filament static auth methods).
- `app/Events/`, `app/Listeners/`, `app/Notifications/`: `NOT_IMPLEMENTED` (model hooks di `AppServiceProvider` & `Auditable`).
