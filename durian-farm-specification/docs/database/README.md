# Database Schema, ERD & Data Dictionary

> **Status**: `VERIFIED` (Skema MariaDB diverifikasi dari 50 file migration dan 37 Eloquent model di `durian-farm-api` @ `e1cd11c` pada `2026-11-25`. Status MariaDB live dan skema SQLite Mobile dicatat secara eksplisit di bawah.)

## Daftar Dokumen

- [`ERD.md`](./ERD.md) — Entity-Relationship Diagram terverifikasi (37 tabel domain + composite FKs + relasi polimorfik).
- [`DATA_DICTIONARY.md`](./DATA_DICTIONARY.md) — Kamus data lengkap seluruh 45 tabel (37 domain + 8 framework/Sanctum), tipe kunci, constraint, index, soft delete, dan gap integritas.
- [`MOBILE_SQLITE_SCHEMA.md`](./MOBILE_SQLITE_SCHEMA.md) — skema lokal versi 2, migrasi, driver per platform, dan penanganan error; diverifikasi terhadap `durian-farm-mobile/lib/` pada 2026-11-26. Audit runtime di perangkat fisik belum dilakukan.

## Catatan Lingkungan Baseline

- **Database Engine Target**: MariaDB (driver Laravel `mysql`).
- **Status Verifikasi MariaDB Live**: `NOT_VERIFIED` (Phase 2 dijalankan dalam mode static read-only tanpa menyentuh MariaDB maupun `.env`).
- **Laporan Audit**: [`../development/PHASE_2_DATABASE_AUDIT.md`](../development/PHASE_2_DATABASE_AUDIT.md).
