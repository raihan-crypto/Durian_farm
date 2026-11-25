# Implementation Plan: <Judul Perubahan>

- **Referensi CR**: `CR-YYYY-MM-DD-XXX`
- **Referensi Impact Analysis**: `IMPACT_ANALYSIS.md`
- **Urutan Eksekusi**: Specification -> Database/Backend API -> Web/Mobile -> Verification

## 1. Tahap 1 — `durian-farm-specification`
- [ ] Perbarui dokumen spesifikasi terdampak (`docs/...`).
- [ ] Buat ADR jika ada keputusan arsitektur baru.

## 2. Tahap 2 — `durian-farm-api` *(jika terdampak)*
- [ ] Buat migration additive (tanpa mengubah migration lama).
- [ ] Perbarui Model, Form Request, Service, Controller, API Resource, Policy, Filament Resource.
- [ ] Tambahkan feature/unit tests & jalankan `vendor/bin/pint --test` serta `php artisan test`.

## 3. Tahap 3 — `durian-farm-web` *(jika terdampak)*
- [ ] Implementasi perubahan UI & integrasi API.
- [ ] Jalankan lint, typecheck, dan test.

## 4. Tahap 4 — `durian-farm-mobile` *(jika terdampak)*
- [ ] Implementasi migrasi SQLite non-destruktif (jika perlu) & pembaruan sync repository.
- [ ] Jalankan `flutter analyze` dan `flutter test`.

## 5. Gate Persetujuan
- [ ] Konfirmasi pengguna diperoleh sebelum eksekusi langkah berisiko tinggi.
