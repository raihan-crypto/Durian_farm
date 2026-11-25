# Standard: Testing & Verification

## 1. Prinsip Pengujian

1. **Automated First**: Setiap perubahan fitur, perbaikan bug, atau hardening keamanan wajib disertai automated test yang menguji perilaku nyata (*behavioral assertion*), bukan sekadar memastikan class/method ada.
2. **Isolasi Database Test**: Pengujian backend wajib berjalan pada database terisolasi (`sqlite :memory:` sesuai `phpunit.xml`), dan tidak boleh memodifikasi database MariaDB development/produksi.
3. **Isolasi Mobile Test**: Pengujian Flutter wajib menggunakan `inMemoryDatabasePath` (SQLite FFI) dan mock platform secure storage agar deterministik dan non-destruktif.

## 2. Gate Verifikasi Minimum per Repository

| Repository | Verifikasi Minimum Wajib |
|---|---|
| `durian-farm-specification` | Pemeriksaan struktur direktori, konsistensi link internal, tidak ada secret/artifact, `git diff --check`. |
| `durian-farm-api` | `php artisan test` (lulus 100%), `vendor/bin/pint --test` (0 pelanggaran), `git diff --check`. |
| `durian-farm-mobile` *(saat ini di `durian-farm-api/mobile`)* | `flutter analyze` (0 issues), `flutter test` (lulus 100%), `git diff --check`. |
| `durian-farm-web` *(rencana)* | Linter, typecheck, unit/integration test, build verification. |

## 3. Cakupan Wajib untuk Perubahan Keamanan

- Uji negatif (*negative test*): akses tanpa autentikasi (401), akses tanpa izin/role (403), akses lintas tenant/organisasi (403/404), payload malformed (422).
- Uji integritas data: pencegahan penghapusan data yang masih memiliki dependensi aktif/historis, preservasi antrean offline saat logout/crash.
