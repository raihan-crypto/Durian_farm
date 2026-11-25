# Test Report: <Judul Perubahan / Sprint>

- **Tanggal**: `YYYY-MM-DD`
- **Repository**: `<durian-farm-api / durian-farm-mobile / durian-farm-web>`
- **Baseline Commit**: `<hash>`

## 1. Ringkasan Eksekusi

| Suite / Tool | Perintah | Hasil | Total Test / Assertions | Catatan |
|---|---|---|---|---|
| PHPUnit | `php artisan test` | PASS / FAIL | ... | In-memory SQLite (`:memory:`) |
| Laravel Pint | `vendor/bin/pint --test` | PASS / FAIL | ... | 0 violations |
| Flutter Analyze | `flutter analyze` | PASS / FAIL | ... | ... |
| Flutter Test | `flutter test` | PASS / FAIL | ... | In-memory SQLite FFI |
| Git Hygiene | `git diff --check` | PASS / FAIL | ... | ... |

## 2. Skenario Uji Baru
1. ...
2. ...

## 3. Konfirmasi Isolasi Data
- [ ] Database MariaDB development/produksi tidak dimodifikasi.
- [ ] Tidak ada data offline pengguna yang dihapus.
