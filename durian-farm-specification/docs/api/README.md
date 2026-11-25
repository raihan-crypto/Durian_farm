# API Contracts (`/api/v1`)

> **Status**: `VERIFIED` (Disinkronkan dari `routes/api.php`, 32 Controllers, 28 Form Requests, dan 26 API Resources di `durian-farm-api` @ `e1cd11c` pada `2026-11-25`)

## Daftar Dokumen

- [`API_CONTRACTS_V1.md`](./API_CONTRACTS_V1.md) — Spesifikasi lengkap 150 endpoint REST API `/api/v1`, autentikasi Sanctum, format respons standar, rate limiting, idempotency, dan HTTP status codes.
- [`OFFLINE_SYNC_CONTRACT.md`](./OFFLINE_SYNC_CONTRACT.md) — Spesifikasi protokol sinkronisasi offline-first mobile (`bootstrap`, `changes`/`pull` dengan cursor pagination & soft-delete tombstones, `push` batch idempotent, dan `logs`).

## Sumber Bukti Utama

- Laporan Audit: [`../development/PHASE_2_API_AUDIT.md`](../development/PHASE_2_API_AUDIT.md)
- Backend Source: `durian-farm-api/routes/api.php` (baseline `e1cd11c`).
