# Cross-Repository Dependencies

> **Status**: `VERIFIED` (Foundation Phase — sesuai kondisi aktual ekosistem pada baseline `e1cd11c`)

## Diagram Hubungan Ekosistem

```mermaid
flowchart LR
    SPEC["durian-farm-specification\n(Single Source of Truth)"]
    API["durian-farm-api\n(Laravel 13 + Filament 5 + MariaDB)\n[Saat ini memuat folder mobile/]"]
    WEB["durian-farm-web\n(Planned)"]
    MOB["durian-farm-mobile\n(Planned Extraction — Flutter + SQLite)"]

    SPEC -.->|"Kontrak API, Schema, Rules, Standar"| API
    SPEC -.->|"Kontrak API, UI/UX & Rules"| WEB
    SPEC -.->|"Kontrak Sync, API & Security"| MOB
    WEB -->|"REST JSON /api/v1 (Sanctum)"| API
    MOB -->|"REST JSON /api/v1 (Sanctum + Sync)"| API
```

## Matriks Dampak Lintas Repository

| Jenis Perubahan | `specification` | `api` | `web` (Planned) | `mobile` |
|---|---|---|---|---|
| Perubahan Business Rules | Wajib update | Wajib (jika berlaku di backend) | Jika terdampak | Jika terdampak |
| Perubahan Schema MariaDB | Wajib update | Wajib (additive migration) | Tidak langsung | Jika memengaruhi payload API / SQLite |
| Perubahan Kontrak `/api/v1` | Wajib update | Wajib | Jika endpoint dikonsumsi | Jika endpoint/sync dikonsumsi |
| Perubahan RBAC / Multi-Tenancy | Wajib update | Wajib | Jika memengaruhi akses UI | Jika memengaruhi akses/sync |
| Perubahan UI Admin Filament | Opsional (jika ubah flow) | Wajib | Tidak | Tidak |
| Perubahan UI / SQLite Lokal Mobile | Jika ubah kontrak sync | Tidak (kecuali ubah API) | Tidak | Wajib |
