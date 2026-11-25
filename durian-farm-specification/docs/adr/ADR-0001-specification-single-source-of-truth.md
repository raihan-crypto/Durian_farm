# ADR-0001: Pembentukan `durian-farm-specification` sebagai Single Source of Truth

- **Status**: Accepted
- **Tanggal**: 2026-11-25
- **Pengambil Keputusan**: Principal Software Architect / Pemilik Proyek

## Konteks

Ekosistem Sistem Informasi Manajemen Perkebunan Durian telah berkembang dengan backend `durian-farm-api` (Laravel 13, Filament 5, MariaDB, Sanctum, Custom RBAC, dan modul mobile Flutter + SQLite) hingga baseline Security Sprint 2 (`e1cd11c`). Ke depan, ekosistem dipersiapkan untuk mendukung multi-repository (`specification`, `api`, `web`, `mobile`) serta kolaborasi intensif dengan AI Coding Agent. Tanpa satu sumber kebenaran terpusat, risiko *specification drift*, breaking API change, dan inkonsistensi lintas repo akan meningkat.

## Keputusan

1. Membentuk repository terpisah `durian-farm-specification` sebagai sibling directory dari `durian-farm-api` yang berperan sebagai **Single Source of Truth**.
2. Menerapkan **Flexible Enterprise Architecture**: perubahan kecil tetap cepat tanpa birokrasi dokumen berat, sementara perubahan menengah/besar/breaking wajib melalui Impact Analysis dan gate persetujuan.
3. Menggunakan struktur kustomisasi yang kompatibel dengan Google Antigravity (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`) serta memisahkan secara eksplisit konvensi runbook internal (`.agents/workflows/`).
4. Mempertahankan `durian-farm-api` pada baseline `e1cd11c` tanpa rewrite; sinkronisasi isi spesifikasi domain dilakukan bertahap melalui audit kode aktual pada fase berikutnya.

## Konsekuensi

- **Positif**: Kontrak API, aturan bisnis, keamanan, dan standar lintas repo memiliki rumah resmi; AI Agent memiliki panduan deterministik untuk perubahan bahasa sehari-hari lintas repo.
- **Risiko / Trade-off**: Memerlukan disiplin pembaruan spesifikasi pada setiap perubahan `Medium`/`Large`/`Breaking` serta audit berkala (`spec-drift-audit`) agar dokumentasi tidak usang.
