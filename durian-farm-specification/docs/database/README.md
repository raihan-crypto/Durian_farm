# Database Schema, ERD & Data Dictionary

> **Status**: `VERIFIED` (Skema MariaDB diverifikasi dari 50 file migration dan 37 Eloquent model di `durian-farm-api` @ `e1cd11c` pada `2026-11-25`. Status MariaDB live dan skema SQLite Mobile dicatat secara eksplisit di bawah.)

## Daftar Dokumen

- [`ERD.md`](./ERD.md) — Entity-Relationship Diagram terverifikasi (37 tabel domain + composite FKs + relasi polimorfik).
- [`DATA_DICTIONARY.md`](./DATA_DICTIONARY.md) — Kamus data lengkap seluruh 45 tabel (37 domain + 8 framework/Sanctum), tipe kunci, constraint, index, soft delete, dan gap integritas.
- `MOBILE_SQLITE_SCHEMA.md` — `NOT_VERIFIED` *(belum diaudit pada Phase 2; skema SQLite lokal berada di `durian-farm-api/mobile/lib/` dan dijadwalkan pada audit mobile terpisah).*

## Catatan Lingkungan Baseline

- **Database Engine Target**: MariaDB (driver Laravel `mysql`).
- **Status Verifikasi MariaDB Live**: `NOT_VERIFIED` (Phase 2 dijalankan dalam mode static read-only tanpa menyentuh MariaDB maupun `.env`).
- **Laporan Audit**: [`../development/PHASE_2_DATABASE_AUDIT.md`](../development/PHASE_2_DATABASE_AUDIT.md).
