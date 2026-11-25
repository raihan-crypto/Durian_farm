# Standard: Cross-Stack Coding Standards

Standar detail per framework dikelola di masing-masing repository implementasi. Dokumen ini menetapkan prinsip umum lintas ekosistem:

## 1. Backend (`durian-farm-api` — Laravel 13 / PHP 8.3 / Filament 5)
- Patuhi PHP 8.3 strict typing (parameter type hints & return types eksplisit) dan kurung kurawal untuk semua struktur kontrol.
- Gunakan Form Request untuk validasi input, Eloquent API Resources untuk respons `/api/v1`, dan `DB::transaction()` untuk operasi tulis multi-tabel.
- Hindari N+1 query (`with()`), gunakan pagination pada endpoint daftar, dan format kode dengan Laravel Pint (`vendor/bin/pint`).
- Utamakan migration *additive*; jangan mengedit migration yang sudah pernah dijalankan.

## 2. Mobile (`durian-farm-mobile` — Flutter / Dart / SQLite)
- Patuhi analisis statis `flutter analyze` tanpa warning.
- Gunakan UUID stabil dari klien untuk operasi offline dan jaga idempotency saat retry sinkronisasi.
- Migrasi skema SQLite lokal (`onUpgrade`) wajib non-destruktif terhadap data antrean offline pengguna (`sync_queue`, `photo_queue`).

## 3. Web (`durian-farm-web` — Planned)
- Seluruh konsumsi data wajib melalui kontrak `/api/v1` yang terdokumentasi di `durian-farm-specification/docs/api/`.
- Otorisasi wajib ditegakkan di server, bukan hanya menyembunyikan elemen UI di frontend.
