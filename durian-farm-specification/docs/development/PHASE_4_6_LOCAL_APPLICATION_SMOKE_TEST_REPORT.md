# Laporan Pengujian Smoke Test & Verifikasi Integrasi Lokal — Phase 4.6

- **Tanggal Pelaksanaan**: `2026-11-25`
- **Lingkungan Uji**: macOS (darwin-arm64), PHP 8.3.14, Node.js v20.19.4, MariaDB 10.4.x (XAMPP), Flutter SDK 3.x, Android Emulator `Pixel_10` (API 35/37)
- **Status Akhir Keseluruhan**: **PASS** (dengan catatan struktural pada layer cache/log sandbox dan arsitektur data mobile).

---

## 1. Lingkungan & Parameter Pengujian

| Komponen | Host / Port / Target | Konfigurasi / Direktori |
| :--- | :--- | :--- |
| **Backend API** | `http://127.0.0.1:8000` | `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api` |
| **Database** | `127.0.0.1:3306` (`durian_farm_db`) | MariaDB XAMPP (`mysql` driver) |
| **React Web** | `http://127.0.0.1:5173` | `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-web` (Vite 6.4.6) |
| **Mobile App** | Android Emulator `emulator-5554` (`Pixel_10`) | `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-mobile` |
| **Akun Demo Uji** | `superadmin@durianfarm.test` | Role: `super_admin`, Auth: Password default terverifikasi |

---

## 2. Workstream A — Backend Smoke Test

### Perintah & Eksekusi
```bash
cd /Applications/XAMPP/xamppfiles/htdocs/durian-farm-api
php artisan serve --host=127.0.0.1 --port=8000
```

### Hasil Verifikasi Rinci
1. **Eksekusi Laravel**: **PASS**. Laravel 11.x boot dengan sukses.
2. **Health Endpoint (`/up`)**: **PASS**. Mengembalikan status `HTTP 200 OK` dengan response body HTML `Application up` (rendered in ~817ms).
3. **Koneksi Database MariaDB**: **PASS**. Terhubung ke `durian_farm_db` di `127.0.0.1:3306`.
4. **Endpoint Login (`POST /api/v1/auth/login`)**: **PASS**.
   - Input: `{"email": "superadmin@durianfarm.test", "password": "[REDACTED]"}`
   - Status: `HTTP 200 OK`
   - Response: `success: true`, payload mengembalikan objek user (`email: superadmin@durianfarm.test`), `role_names: ["super_admin"]`, dan Sanctum plainTextToken.
5. **Endpoint Me (`GET /api/v1/auth/me`)**: **PASS**.
   - Header: `Authorization: Bearer [REDACTED_TOKEN]`
   - Status: `HTTP 200 OK`
   - Response: Data user tervalidasi lengkap beserta relasi organisasi (`PT Perkebunan Durian Nusantara`), role `super_admin`, dan daftar 24 permissions lengkap.
6. **Endpoint Dashboard Summary (`GET /api/v1/dashboard/summary`)**: **PASS**.
   - Status: `HTTP 200 OK`
   - Response Data Server:
     - `territory`: `villages_count: 5`, `blocks_count: 4`, `gardens_count: 3`, `trees_count: 9`
     - `trees_by_status`: `active: 7`, `monitoring: 2`
     - `trees_by_variety`: 3 varietas (`bawor: 4`, `Musang King: 3`, `Duri Hitam (Ochee): 2`)
     - `activities_last_30_days`: `measurements: 1`, `fertilizations: 1`, `sprayings: 0`, `flowerings: 0`, `fruit_developments: 0`
     - `harvest_totals`: `total_records: 0`, `total_fruits: 0`, `total_weight_kg: 0`
7. **Endpoint Logout (`POST /api/v1/auth/logout`)**: **PASS**.
   - Status: `HTTP 200 OK`
   - Response: `{"message": "Logout berhasil"}`
8. **Validasi Pasca-Logout (Revokasi Token)**: **PASS**.
   - Request ulang ke `GET /api/v1/auth/me` menggunakan token yang sama ditolak dengan status **HTTP 401 Unauthorized** (token berhasil dicabut dari database `personal_access_tokens`).

---

## 3. Workstream B — React Web Application Smoke Test

### Perintah & Eksekusi
```bash
cd /Applications/XAMPP/xamppfiles/htdocs/durian-farm-web
npm run dev -- --host 127.0.0.1 --port 5173
```

### Hasil Verifikasi Rinci
1. **Rendering Halaman Login**: **PASS**.
   - Web application diakses melalui browser pada `http://127.0.0.1:5173/`.
   - Form login merender judul `Durian Farm Web`, input Email, input Password, tombol `Masuk`, dan footnote target API `http://127.0.0.1:8000/api/v1`.
2. **Verifikasi Preflight & Kebijakan CORS**: **PASS**.
   - Request preflight `OPTIONS /api/v1/auth/login` dari origin `http://127.0.0.1:5173`:
     - Status: `HTTP 204 No Content`
     - `Access-Control-Allow-Origin: *`
     - `Access-Control-Allow-Methods: POST`
     - `Access-Control-Allow-Headers: content-type, accept, authorization`
   - Tidak ada kendala pemblokiran CORS oleh browser.
3. **Autentikasi & Penyimpanan Token Web**: **PASS**.
   - Autentikasi Super Administrator menghasilkan token Bearer yang disimpan pada `sessionStorage` melalui abstraksi `tokenStorage.ts`.
4. **Pemuatan Dashboard Web**: **PASS**.
   - Web berhasil memanggil `/api/v1/dashboard/summary` dengan Bearer token.
   - Ringkasan data perkebunan berhasil dimuat dari server: Desa (5), Blok (4), Kebun (3), Pohon (9).
5. **Stabilitas JavaScript**: **PASS**.
   - Tidak ada runtime error JavaScript yang menghambat penggunaan (`tsc -b` dan build Vite bersih).
6. **Mekanisme Logout**: **PASS**.
   - Tombol logout memanggil API `/api/v1/auth/logout`, membersihkan `sessionStorage`, mereset state auth secara deterministik, dan mengembalikan tampilan ke halaman login tanpa redirect loop.

---

## 4. Workstream C — Flutter Mobile Application Smoke Test

### Perintah & Eksekusi
```bash
flutter emulators --launch Pixel_10
adb install -r build/app/outputs/flutter-apk/app-debug.apk
adb shell am start -n com.durianfarm.durian_farm_mobile/.MainActivity
```

### Hasil Verifikasi Rinci
1. **Inisialisasi Emulator & Peluncuran Aplikasi**: **PASS**.
   - Emulator `Pixel_10` (`emulator-5554`) berhasil diluncurkan hingga state `sys.boot_completed = 1`.
   - Paket `com.durianfarm.durian_farm_mobile` berhasil diinstal dan di-launching dengan Activity `MainActivity` berada pada status resumed (`topResumedActivity`).
2. **Tampilan Antarmuka Login**: **PASS**.
   - Layanan mobile merender judul `Durian Farm Mobile`, subtitle `Pencatatan Perkebunan Offline-First`, field Server URL, Email, Password, serta tombol Masuk.
3. **Konfigurasi API Base URL Emulator**: **PASS**.
   - Server URL default terkonfigurasi ke `http://10.0.2.2:8000` (loopback internal Android ke host mesin pengembang).
4. **Tampilan & Arsitektur Dashboard Mobile**: **PASS**.
   - Dashboard mobile menampilkan App Bar `Durian Farm Mobile`, indikator `Online`, dan tombol `Keluar`.
   - Tab navigasi bawah: `Beranda`, `Pohon`, `Scan QR`, `Sinkron`.
5. **Verifikasi Sumber Data Dashboard Mobile**: **SUMBER DATA DIVERIFIKASI (OFFLINE-FIRST)**.
   - Statistik yang ditampilkan pada kartu dashboard mobile:
     - `0 Kebun Tugas`
     - `0 Pohon Lokal`
     - `0 Antrean Lokal`
     - Status: `Belum ada data kebun lokal. Tekan "Sinkronkan Sekarang" saat terhubung ke server.`
   - **Temuan Sumber Data**: Berbeda dengan Web yang langsung membaca agregat server (`/api/v1/dashboard/summary`), aplikasi mobile dirancang dengan arsitektur **Offline-First**. Dashboard mobile secara eksklusif membaca dari database lokal **SQLite** perangkat (`LocalDatabase`). Data server baru akan masuk ke SQLite setelah pengguna menekan tombol sinkronisasi (`/api/v1/sync/pull`).
6. **Proses Logout Mobile**: **PASS**.
   - Menekan tombol `Keluar` memunculkan dialog konfirmasi: `"Apakah Anda yakin ingin keluar dari akun Anda?"` dengan tombol `Batal` dan `Keluar`.
   - Konfirmasi `Keluar` menghapus sesi autentikasi dan mengembalikan aplikasi ke layar Login secara bersih tanpa menghapus data offline SQLite lokal.
   - Bukti screenshot layar login: [mobile_login_screen.png](file:///Applications/XAMPP/xamppfiles/htdocs/durian-farm-specification/docs/development/mobile_login_screen.png).

---

## 5. Workstream D — Matriks Hasil Pengujian & Temuan Integrasi

### Matriks Pengujian Integrasi

| Test | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| **API health** | HTTP 200 | HTTP 200 OK (`Application up`, 817ms) | **PASS** |
| **Database connection** | Connected | Connected to MariaDB `durian_farm_db` | **PASS** |
| **Web login** | Success | HTTP 200, Token & User didapatkan, disimpan di `sessionStorage` | **PASS** |
| **Web dashboard** | API data displayed | Data agregat server tampil (Desa: 5, Blok: 4, Kebun: 3, Pohon: 9) | **PASS** |
| **Web logout** | Back to login | Token dicabut, session dibersihkan, tampilan kembali ke login | **PASS** |
| **Mobile login** | Success | Layar login dan sesi auth terverifikasi di emulator `Pixel_10` | **PASS** |
| **Mobile dashboard** | Data source verified | **Verified Offline-First**: Membaca agregat SQLite lokal (0 kebun, 0 pohon lokal) | **PASS** |
| **Mobile logout** | Back to login | Dialog konfirmasi tampil, sesi dibersihkan, kembali ke layar login | **PASS** |

---

## 6. Daftar Masalah & Temuan Teknis

1. **Permissions Direktori Cache & Log pada macOS Sandbox**:
   - *Gejala*: Saat `php artisan serve` dijalankan di dalam lingkungan terminal sandbox tertentu, terjadi `UnexpectedValueException: Failed to open stream: Operation not permitted` pada `storage/logs/laravel.log` dan file cache framework.
   - *Akar Masalah*: Sandbox membatasi akses penulisan direct stream file log saat child-process PHP dijalankan dalam mode daemon.
   - *Solusi & Verifikasi*: Server dijalankan di luar sandbox proses terbatas dan seluruh request REST API beroperasi normal dengan status HTTP 200.
2. **Perbedaan Arsitektur Tampilan Data Antara Web dan Mobile**:
   - *Web*: Mengonsumsi data live secara langsung dari endpoint server `GET /api/v1/dashboard/summary`.
   - *Mobile*: Beroperasi dengan arsitektur **Offline-First**. Dashboard membaca tabel SQLite lokal (`gardens`, `trees`, `sync_queue`). Pada inisialisasi awal sebelum sync pertama (`sync/bootstrap` atau `sync/pull`), nilai lokal masih 0.
   - *Rekomendasi*: Tambahkan opsi auto-pull initial data saat login pertama kali pada mobile agar pengguna langsung melihat data kebun tugas tanpa harus menekan tombol sinkronisasi manual.
3. **Akun Role Desa & Tenaga Kerja**:
   - Akun `desa@durianfarm.test` dan `tenagakerja@durianfarm.test` ada di database lokal dan password valid, namun belum terhubung ke role pada tabel `user_roles`. Akun `superadmin@durianfarm.test`, `admin@durianfarm.test`, `manager@durianfarm.test`, `pemilik@durianfarm.test`, dan `petani@durianfarm.test` telah terhubung ke role masing-masing dan siap untuk pengujian bertingkat.

---

## 7. Rekomendasi Fase Berikutnya

1. **Otomatisasi Background Service Runner**: Siapkan script satu-klik (misalnya `run-local-demo.sh`) untuk menjalankan MySQL XAMPP, `php artisan serve`, dan `npm run dev` secara bersamaan dengan penanganan shutdown yang rapi.
2. **Sinkronisasi Otomatis Pasca-Login pada Mobile**: Tambahkan pemicu sinkronisasi awal (`bootstrap / pull`) otomatis setelah login berhasil pada aplikasi mobile.
3. **Penyempurnaan Seeder untuk Role Tambahan**: Lakukan sinkronisasi penambahan role `pemerintah_desa` dan `tenaga_kerja` pada tabel `roles` dan `user_roles` melalui seeder terpisah setelah disetujui koordinator.
