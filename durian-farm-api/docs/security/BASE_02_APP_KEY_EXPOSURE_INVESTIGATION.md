# Security Investigation — BASE-02: `APP_KEY` Exposure & Environment Impact Assessment

- **Tanggal Investigasi**: `2026-11-25`
- **Proyek**: Sistem Informasi Manajemen Perkebunan Durian
- **Repository Target**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api`
- **Framework**: Laravel `v13.43.0` (PHP `8.3.14`, Filament `v5.11.4`, Sanctum `v4.5.0`)
- **Finding ID**: `BASE-02`
- **Mode Pemeriksaan**: Strictly Read-Only (`IMPLEMENTATION EVIDENCE FIRST — NO ASSUMPTION`)
- **Status Remediasi**: **PENDING USER APPROVAL** *(belum ada perubahan file konfigurasi, key, database, maupun Git)*

---

## 1. Executive Summary

File backup editor `.env.save` di root repository `durian-farm-api` terkonfirmasi **tracked di Git**, **tidak ter-ignore oleh `.gitignore`**, masuk pada initial commit **`f6c5ce5`** (`2026-11-17 23:13:58 +0700`), dan **sudah ter-push ke remote `origin`** (`remotes/origin/main`). Pemeriksaan key-only tanpa mencetak nilai secret mengonfirmasi bahwa `.env.save` memuat **`APP_KEY` non-empty** (`length=51`, format Laravel `AES-256-CBC`) yang **`MATCH`** dengan `APP_KEY` pada file `.env` lokal aktif saat ini.

Kabar baik dari sisi dampak rotasi: seluruh pemeriksaan source code (`app/`, `config/`, `bootstrap/`, `routes/`) mengonfirmasi **0 penggunaan `Crypt` facade, `encrypt()`/`decrypt()`, encrypted model casts, maupun Signed URLs**. Token Sanctum API (`personal_access_tokens`) dan password (`bcrypt`) **tidak bergantung pada `APP_KEY`**. Dampak rotasi `APP_KEY` terbatas pada invalidasi cookie terenkripsi dan session web/Filament (`/admin`), sehingga **rotasi bersih langsung (`php artisan key:generate`) tanpa menyimpan key terpapar pada `APP_PREVIOUS_KEYS`** sangat aman dan direkomendasikan.

---

## 2. Scope and Methodology

- **Ruang Lingkup**: Repository lokal `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` (`HEAD`: `e1cd11c2f7d1ba37e30be8012f86de53988dddea`). Repository `durian-farm-specification` tidak diubah.
- **Metode**:
  1. Inspeksi Git read-only (`git branch`, `git rev-parse`, `git status`, `git remote -v`, `git ls-files`, `git check-ignore`, `git log --all --full-history`).
  2. Audit key-only pada `.env.save` dan blob historis `f6c5ce5:.env.save` menggunakan script Python lokal yang hanya melaporkan nama key, status `EMPTY`/`NON-EMPTY`, dan panjang karakter — **tanpa pernah mencetak nilai secret**.
  3. Pemindaian statis `app/`, `config/`, `bootstrap/`, `routes/` untuk seluruh pemakaian `APP_KEY`, `Crypt`, `encrypt`/`decrypt`, model casts, Signed URLs, `EncryptCookies`, dan `SESSION_ENCRYPT`.
  4. Perbandingan `APP_KEY` lintas file `.env*` di memori menggunakan `hmac.compare_digest` yang hanya mengeluarkan status `MATCH` / `DIFFERENT` / `MISSING`.
- **Batasan Pemeriksaan**:
  - Tidak ada akses ke server staging/production maupun API GitHub remote (status visibilitas public/private, fork, dan environment staging/production dicatat sebagai `NOT_VERIFIED`).
  - Tidak ada perintah destruktif, tidak ada perubahan file konfigurasi/database/Git.

---

## 3. Git Exposure Findings (Investigasi A)

| Atribut | Temuan Terverifikasi | Status | Risiko | Bukti |
|---|---|---|---|---|
| Branch & HEAD aktif | `main` @ `e1cd11c2f7d1ba37e30be8012f86de53988dddea` | `VERIFIED` | Info | `git branch --show-current`, `git rev-parse HEAD` |
| Working tree (sebelum laporan ini) | Bersih (`0` perubahan) | `VERIFIED` | Info | `git status --short` |
| Remote repository | `origin` -> `https://github.com/raihan-crypto/durian-farm-api.git` | `VERIFIED` | Info | `git remote -v` |
| Daftar branch & tag lokal/remote | `* main`, `remotes/origin/main`; `0` tags | `VERIFIED` | Info | `git branch -a`, `git tag -l` |
| Status `.env.save` di Git | **TRACKED** dan **NOT IGNORED** | `CONFIRMED` | **High** | `git ls-files .env.save` -> `.env.save`; `git check-ignore -v .env.save` -> *(not ignored)* |
| Aturan `.gitignore` untuk `.env` | Hanya meng-ignore `.env`, `.env.backup`, `.env.production` (tidak mencakup `.env.save` atau `.env.*`) | `CONFIRMED` | **Medium** | `.gitignore:3-5` |
| Commit pertama & riwayat `.env.save` | 1 commit saja: `f6c5ce5d87de60b690c2a2c8deb3f7722dc44cbf` (`2026-11-17 23:13:58 +0700`, +65 baris). Tidak pernah diubah atau dihapus di commit berikutnya. | `CONFIRMED` | **High** | `git log --all --full-history --stat -- .env.save` |
| Jangkauan remote | Commit `f6c5ce5` **terjangkau oleh `remotes/origin/main`** | `CONFIRMED` | **High** | `git branch -a --contains f6c5ce5` |
| File `.env*` lain di Git history | Hanya `.env.example` dan `.env.save` (`.env` aktif tidak pernah masuk Git) | `VERIFIED` | Info | `git log --all --name-only --pretty=format: -- '.env*'` |

- **Batasan**: Pemeriksaan branch/tag lain hanya mencerminkan ref yang sudah ter-fetch secara lokal (`remotes/origin/main`). Keberadaan branch/fork tambahan di sisi server GitHub berstatus `NOT_VERIFIED`.

---

## 4. Secret Exposure Findings (Investigasi B — Key-Only)

Total entri aktif `KEY=VALUE` di `.env.save`: **48 keys**. Seluruh nilai disensor ketat.

| Nama Key | Status | Panjang | Kategori Risiko | Catatan |
|---|---|---|---|---|
| `APP_KEY` | **NON-EMPTY** | `51` | **CRITICAL (`CRITICAL_CRYPTO_KEY`)** | Panjang 51 sesuai format kunci enkripsi Laravel `base64:<44-char>` (`AES-256-CBC`). |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` | **NON-EMPTY** | `5`, `9`, `4`, `14`, `4` | **MEDIUM (`MEDIUM_INFRA_METADATA`)** | Metadata koneksi database lokal/pengembangan. |
| `DB_PASSWORD` | **EMPTY** | `0` | **LOW (`LOW_EMPTY_PLACEHOLDER`)** | Tidak berisi password. |
| `REDIS_PASSWORD` | **EMPTY** (`null`) | `4` | **LOW (`LOW_EMPTY_PLACEHOLDER`)** | Nilai literal `null`/kosong. |
| `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SCHEME` | **EMPTY** (`null`) | `4` | **LOW (`LOW_EMPTY_PLACEHOLDER`)** | Nilai literal `null`/kosong. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET` | **EMPTY** | `0` | **LOW (`LOW_EMPTY_PLACEHOLDER`)** | Tidak berisi kredensial AWS. |
| `REDIS_CLIENT`, `REDIS_HOST`, `REDIS_PORT`, `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `AWS_DEFAULT_REGION`, `AWS_USE_PATH_STYLE_ENDPOINT` | **NON-EMPTY** | `3`–`17` | **MEDIUM (`MEDIUM_INFRA_METADATA`)** | Konfigurasi standar host/mailer/region. |
| `IOT_INGEST_KEY` / token pihak ketiga lainnya | **TIDAK ADA** di `.env.save` | — | **NONE** | Tidak ditemukan di `.env.save`. |

- **Pemeriksaan Git History `.env.save`**: Hanya terdapat **1 commit** (`f6c5ce5`), dan isi blob `f6c5ce5:.env.save` **100% identik** dengan file `.env.save` di working tree (`identical_to_working_tree=True`). Tidak ada secret historis tambahan.
- **Batasan**: Analisis dilakukan berbasis key dan panjang nilai tanpa menampilkan konten nilai.

---

## 5. `APP_KEY` Usage Analysis (Investigasi C)

| Area Penggunaan `APP_KEY` | Status di Codebase | Risiko Jika Bocor | Bukti File & Baris |
|---|---|---|---|
| Konfigurasi cipher & key utama | `IMPLEMENTED` (`AES-256-CBC`, `env('APP_KEY')`) | **High** | `config/app.php:98, 100` |
| Dukungan `previous_keys` (Laravel 13) | `IMPLEMENTED` (`env('APP_PREVIOUS_KEYS')`, saat ini kosong di `.env`) | Info | `config/app.php:102-106` |
| `Crypt` facade / `encrypt()` / `decrypt()` | `NOT_IMPLEMENTED` (`0` kemunculan) | **None** | Pemindaian `app/`, `config/`, `bootstrap/`, `routes/` |
| Encrypted Model Casts (`encrypted`, `encrypted:array`, dll.) | `NOT_IMPLEMENTED` (`0` kemunculan; hanya `'password' => 'hashed'` yang memakai bcrypt) | **None** | `app/Models/User.php:49` + pemindaian 37 model |
| Signed URLs (`signedRoute`, `ValidateSignature`, dll.) | `NOT_IMPLEMENTED` (`0` kemunculan) | **None** | Pemindaian `app/`, `routes/`, `bootstrap/` |
| Custom Encryption Service | `NOT_IMPLEMENTED` (`0` service enkripsi di `app/Services/`) | **None** | Inventarisasi 11 service di `app/Services/` |
| Encrypted Cookies (`EncryptCookies`) | `IMPLEMENTED` (Filament `/admin`, web session/XSRF, Sanctum SPA config) | **High** (potensi dekripsi/forgery cookie & gadget-chain bila payload tidak aman) | `app/Providers/Filament/AdminPanelProvider.php:18, 57`; `config/sanctum.php:3, 85`; `config/session.php:225`; `config/cache.php:130` |
| Session Payload Encryption (`SESSION_ENCRYPT`) | `IMPLEMENTED` di config (default `false`; di `.env` lokal aktif panjang=5) | **Low-Medium** (cookie session tetap terenkripsi via `EncryptCookies`) | `config/session.php:50` |
| Data Bisnis Terenkripsi di DB | `NOT_IMPLEMENTED` (`0` kolom terenkripsi `APP_KEY`) | **None** | Audit 37 model & 50 migration |
| Integrasi Eksternal Bergantung `APP_KEY` | `NOT_IMPLEMENTED` (Weather Open-Meteo tanpa key; IoT pakai `IOT_INGEST_KEY`; Sanctum Bearer token pakai SHA-256) | **None** | `WeatherService.php`, `IotDeviceController.php:174-179`, `personal_access_tokens` |

---

## 6. Environment Comparison (Investigasi D)

Perbandingan dilakukan secara lokal di memori menggunakan `hmac.compare_digest` tanpa menampilkan nilai key:

| Perbandingan Environment | Hasil | Risiko | Bukti / Catatan |
|---|---|---|---|
| `.env.save` vs `.env` (lokal aktif) | **`MATCH`** (`len=51`) | **High** | File `.env` lokal aktif masih menggunakan `APP_KEY` yang persis sama dengan `.env.save` yang telah ter-push di `f6c5ce5`. Timestamp keduanya identik (`Nov 17 22:49`, selisih 1 byte). |
| `.env.save` vs `.env.example` | **`MISSING`** (`.env.example` kosong) | **None** | `.env.example:3` hanya berisi `APP_KEY=` (aman). |
| `.env.save` vs Staging Environment | **`NOT_VERIFIED`** | **Unknown (Wajib Dicek)** | Server/environment staging tidak dapat diakses dari workspace ini. |
| `.env.save` vs Production Environment | **`NOT_VERIFIED`** | **Unknown (Wajib Dicek)** | Server/environment production tidak dapat diakses dari workspace ini. **Jangan menganggap `.env` lokal mewakili production.** |

---

## 7. Rotation Impact Assessment (Investigasi E)

### 7.1 Dampak Rotasi `APP_KEY`

| Komponen | Terdampak Rotasi? | Dampak Operasional |
|---|---|---|
| Session pengguna Web & Filament (`/admin`) | **YA** | Seluruh sesi browser/Filament aktif akan ter-logout dan diminta login ulang (dampak rendah & wajar). |
| Encrypted Cookies (`EncryptCookies`, `XSRF-TOKEN`) | **YA** | Cookie lama tidak dapat didekripsi; browser otomatis menerima cookie baru pada request berikutnya. |
| Sanctum API Bearer Tokens (Mobile / REST `/api/v1`) | **TIDAK** | Token Sanctum di-hash dengan SHA-256 (`personal_access_tokens.token`), tidak bergantung pada `APP_KEY`. |
| Password Pengguna | **TIDAK** | Menggunakan bcrypt (`'password' => 'hashed'`), independen dari `APP_KEY`. |
| Data Bisnis & Historis di MariaDB | **TIDAK** | Tidak ada kolom database yang dienkripsi dengan `APP_KEY` (`0` encrypted casts / `0` `Crypt::`). |
| QR Code Publik Pohon (`/t/{token}`) | **TIDAK** | Menggunakan token acak 40 karakter tersimpan di tabel `tree_qr_codes`, bukan Signed URL. |
| IoT Telemetry Ingest (`X-IoT-Ingest-Key`) | **TIDAK** | Menggunakan `config('durian.iot.ingest_key')`, independen dari `APP_KEY`. |

### 7.2 Opsi Remediasi & Trade-Off (`APP_PREVIOUS_KEYS`)

Laravel 13 secara native mendukung `APP_PREVIOUS_KEYS` (`config/app.php:102-106`), namun perlu evaluasi trade-off:

- **Opsi A — Immediate Clean Rotation (TANPA `APP_PREVIOUS_KEYS`) — DIREKOMENDASIKAN**:
  - *Mekanisme*: Ganti `APP_KEY` dengan kunci baru (`php artisan key:generate`) dan biarkan `APP_PREVIOUS_KEYS` kosong.
  - *Kelebihan*: Langsung memutus 100% risiko dekripsi/forgery cookie dari key yang bocor; tidak ada data bisnis yang hilang karena tidak ada data terenkripsi `APP_KEY`.
  - *Kekurangan*: Pengguna Filament/web yang sedang login harus login ulang sekali.
- **Opsi B — Graceful Rotation (DENGAN `APP_PREVIOUS_KEYS`) — TIDAK DIREKOMENDASIKAN untuk kasus kebocoran**:
  - *Mekanisme*: Memindahkan key lama ke `APP_PREVIOUS_KEYS` sementara.
  - *Kekurangan*: Memperpanjang jendela paparan kunci yang sudah terkompromi tanpa manfaat nyata karena tidak ada data bisnis terenkripsi yang perlu dimigrasikan.

---

## 8. Repository Exposure Assessment (Investigasi F)

| Aspek | Status | Risiko | Catatan |
|---|---|---|---|
| Visibilitas GitHub (`public` vs `private`) | **`NOT_VERIFIED`** | **High** (asumsi terburuk: public) | Tidak dapat diverifikasi tanpa akses jaringan/API GitHub. **Meskiput private, kunci yang sudah masuk Git history tetap dianggap terkompromi** (risiko eksposur kolaborator, clone lama, atau perubahan visibilitas di masa depan). |
| Keberadaan Fork / Clone / Branch Remote Lain | **`NOT_VERIFIED`** | **Medium-High** | Perlu diperiksa langsung di GitHub (`Settings`, `Insights -> Forks / Traffic`, dan daftar `Branches`). |
| Risiko Jika Pernah Diakses Pihak Lain | **CONFIRMED** | **High** | Siapa pun yang pernah meng-clone `origin/main` sejak `2026-11-17` memiliki salinan `APP_KEY` dari `f6c5ce5`. Menghapus file di commit baru saja **tidak** menghapusnya dari history. |
| Koordinasi Pembersihan Git History | **REQUIRED** (bila `git filter-repo` dipilih) | **Medium** (risiko rewrite history) | Membutuhkan freeze sementara commit dari seluruh kontributor, `git filter-repo --invert-paths --path .env.save`, force-push terkoordinasi ke `origin/main`, serta re-clone/reset oleh seluruh pengembang. **Rotasi `APP_KEY` tetap wajib dilakukan terlebih dahulu** karena history rewrite tidak dapat mencabut salinan yang sudah ter-clone. |

---

## 9. Risk Classification

| Dimensi | Klasifikasi | Justifikasi Berbasis Bukti |
|---|---|---|
| **Overall Risk Rating (`BASE-02`)** | **HIGH** | `APP_KEY` aktif (`MATCH` dengan `.env` lokal) ter-commit dan ter-push ke `origin/main` (`f6c5ce5`). |
| **Exploitability** | **Medium–High** (tergantung visibilitas repo GitHub & apakah production memakai key yang sama) | Kunci dapat langsung dibaca dari commit `f6c5ce5` oleh siapa pun yang memiliki akses baca ke repo. |
| **Business Data Confidentiality Impact** | **Low** (pada kondisi kode saat ini) | Tidak ada data bisnis di database yang dienkripsi memakai `APP_KEY`; risiko utama adalah session/cookie forgery dan deserialization attack pada Filament/web. |
| **Remediation Complexity** | **Low** | Tidak ada data terenkripsi yang perlu re-encryption; rotasi `APP_KEY` tidak memutus token Sanctum mobile. |

---

## 10. Recommended Remediation Plan (BELUM DIEKSEKUSI)

Urutan remediasi yang diusulkan setelah mendapat persetujuan eksplisit pengguna:

1. **Konfirmasi Environment Terdampak**: Maintainer memeriksa visibilitas repo GitHub (`public`/`private`), daftar fork, serta memverifikasi apakah server staging/production (jika sudah ada) memakai `APP_KEY` yang sama dengan `.env.save`.
2. **Backup Aman & Rencana Pemulihan**: Buat backup terenkripsi/lokal (di luar direktori Git) untuk `.env` aktif dan buat backup tag/clone lokal repository `durian-farm-api` sebelum perubahan Git apa pun.
3. **Rotasi `APP_KEY` (Opsi A — Clean Rotation)**: Jalankan `php artisan key:generate` pada `.env` lokal dan setiap environment terdampak (staging/production jika `MATCH`), bersihkan config cache (`php artisan config:clear`), dan pastikan `APP_PREVIOUS_KEYS` tetap kosong.
4. **Pengamanan `.gitignore`**: Tambahkan aturan pada `durian-farm-api/.gitignore` untuk memblokir `.env.save` dan pola `.env.*` dengan pengecualian `!.env.example` (dan pastikan `.env` tetap di-ignore).
5. **Penghapusan `.env.save` dari Git Tracking**: Jalankan `git rm .env.save` (atau `git rm --cached .env.save` + hapus file lokal `.env.save`) dan commit perubahan `.gitignore` + penghapusan `.env.save`.
6. **Evaluasi Pembersihan Git History**:
   - *Pilihan 6A (Standar pasca-rotasi untuk repo private internal)*: Cukup rotasi `APP_KEY` + hapus `.env.save` di commit terbaru tanpa rewrite history (risiko koordinasi tim nol).
   - *Pilihan 6B (Pembersihan total — disarankan jika repo public atau kebijakan kepatuhan mewajibkan)*: Jalankan `git filter-repo --invert-paths --path .env.save` pada clone bersih.
7. **Koordinasi Force-Push (Hanya Jika Pilihan 6B Dipilih)**: Informasikan seluruh kolaborator, lakukan `git push --force-with-lease origin main`, dan instruksikan re-clone bersih.
8. **Verifikasi Pasca-Remediasi**: Pastikan `git ls-files .env.save` kosong, `git check-ignore -v .env.save` ter-ignore, `APP_KEY` baru berbeda (`DIFFERENT`) dari key lama, login Filament `/admin` & REST API `/api/v1` normal, serta seluruh automated test suite (`php artisan test`) lulus.

---

## 11. Verification Checklist (Untuk Fase Eksekusi Nanti)

- [ ] Visibilitas GitHub (`public`/`private`) & status staging/production terkonfirmasi.
- [ ] `APP_KEY` baru digenerate dan terverifikasi `DIFFERENT` dari `.env.save` lama.
- [ ] `.env.save` tidak lagi ada di working tree maupun `git ls-files`.
- [ ] `.gitignore` memblokir `.env.save` dan `.env.*` (kecuali `.env.example`).
- [ ] `php artisan config:clear` dijalankan dan login Filament `/admin` + `/api/v1/auth/login` berfungsi normal.
- [ ] Jika history scrubbing dipilih: `git log --all --full-history -- .env.save` mengembalikan output kosong.
- [ ] `php artisan test` lulus 100%.

---

## 12. Items Requiring User Approval

Mohon konfirmasi pengguna sebelum fase eksekusi remediasi dimulai:
1. **Konfirmasi Environment**: Apakah sudah ada server staging/production yang berjalan, dan apakah visibilitas GitHub `durian-farm-api` saat ini `public` atau `private`?
2. **Persetujuan Rotasi `APP_KEY` Lokal**: Apakah disetujui menjalankan rotasi `APP_KEY` (`Opsi A`, tanpa `APP_PREVIOUS_KEYS`) pada `.env` lokal `durian-farm-api`?
3. **Persetujuan Pembersihan File & `.gitignore`**: Apakah disetujui memperbarui `.gitignore` dan menghapus `.env.save` dari Git tracking (`git rm .env.save`)?
4. **Pilihan Git History Scrubbing**: Apakah cukup dengan **Pilihan 6A** (rotasi key + hapus di commit baru, tanpa rewrite history) atau memerlukan **Pilihan 6B** (`git filter-repo` + force-push terkoordinasi)?

---

## 13. Evidence and Command Log (Read-Only, Sanitized)

| Command | Ringkasan Output Aman |
|---|---|
| `git -C durian-farm-api branch --show-current && git -C durian-farm-api rev-parse HEAD` | `main`, `e1cd11c2f7d1ba37e30be8012f86de53988dddea` |
| `git -C durian-farm-api status --short` | *(kosong — working tree bersih)* |
| `git -C durian-farm-api remote -v` | `origin https://github.com/raihan-crypto/durian-farm-api.git` |
| `git -C durian-farm-api ls-files .env.save` | `.env.save` |
| `git -C durian-farm-api check-ignore -v .env.save` | *(exit 1 — not ignored)* |
| `git -C durian-farm-api log --all --full-history --stat -- .env.save` | 1 commit: `f6c5ce5d87de60b690c2a2c8deb3f7722dc44cbf` (+65 baris) |
| `git -C durian-farm-api branch -a --contains f6c5ce5` | `* main`, `remotes/origin/main` |
| `git -C durian-farm-api log --all --name-only --pretty=format: -- '.env*'` | `.env.example`, `.env.save` |
| Python key-only parser pada `.env.save` & `f6c5ce5:.env.save` | `48` keys, `APP_KEY` `NON-EMPTY` (`len=51`), `DB_PASSWORD`/`REDIS_PASSWORD`/`MAIL_PASSWORD`/`AWS_*` `EMPTY`, `identical_to_working_tree=True` |
| Python `hmac.compare_digest` (`.env.save` vs `.env` & `.env.example`) | `.env`: **`MATCH`** (`len=51`); `.env.example`: **`MISSING`** |
| Python static code scan `app/`, `config/`, `bootstrap/`, `routes/` | `Crypt`/`encrypt`/`decrypt`: `0`; Encrypted model casts: `0`; Signed URLs: `0`; `config/app.php:98-106`; `AdminPanelProvider.php:18,57`; `config/sanctum.php:3,85`; `config/session.php:50` |
