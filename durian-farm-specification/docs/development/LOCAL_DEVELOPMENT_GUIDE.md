# Panduan Pengembangan & Demo Lokal — Durian Farm

Dokumen ini menjelaskan tata cara menjalankan dan mendemonstrasikan ekosistem aplikasi **Durian Farm** (Backend API, Web Dashboard, dan Mobile App) di lingkungan pengembangan lokal (macOS / XAMPP).

---

## 1. Lokasi & Arsitektur Database

- **Database Engine**: MariaDB 10.4.x (disediakan via bundle XAMPP macOS).
- **Host**: `127.0.0.1` (Lokal).
- **Port**: `3306`.
- **Nama Database**: `durian_farm_db`.
- **Driver**: `mysql` (PDO MySQL).
- **Status Skema**: 46 tabel total (37 tabel domain + 8 tabel framework/Sanctum + 1 tabel internal migrations). 100% dari 50 migration file Laravel telah berstatus migrasi (`Ran`).

### Cara Membuka phpMyAdmin
1. Pastikan modul Apache dan MySQL pada XAMPP Control Panel (`manager-osx.app`) berada dalam status **Running**.
2. Buka browser web dan akses URL:
   ```text
   http://localhost/phpmyadmin
   ```
3. Pilih database `durian_farm_db` pada panel navigasi sebelah kiri untuk menginspeksi tabel dan relasi data secara visual.

---

## 2. Cara Menjalankan Backend API & Filament Admin

Repository: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api`

1. Buka terminal dan masuk ke direktori backend:
   ```bash
   cd /Applications/XAMPP/xamppfiles/htdocs/durian-farm-api
   ```
2. Pastikan file `.env` lokal sudah dikonfigurasi ke database lokal:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=durian_farm_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```
3. Jalankan server lokal Laravel:
   ```bash
   php artisan serve --host=127.0.0.1 --port=8000
   ```
4. Verifikasi Health Endpoint & Admin Panel:
   - **Health Check**: `http://127.0.0.1:8000/up` (mengembalikan HTTP 200).
   - **Filament Admin Panel**: `http://127.0.0.1:8000/admin` (untuk role `super_admin`, `admin`, `plantation_manager`, `owner`).
   - **REST API Base URL**: `http://127.0.0.1:8000/api/v1`

---

## 3. Cara Menjalankan Web Dashboard (React 19 + TypeScript + Vite)

Repository: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-web`

1. Buka terminal dan masuk ke direktori web:
   ```bash
   cd /Applications/XAMPP/xamppfiles/htdocs/durian-farm-web
   ```
2. Pastikan konfigurasi environment `.env` atau `.env.example` mengarah ke backend API:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   VITE_APP_NAME="Durian Farm Web"
   ```
3. Jalankan development server:
   ```bash
   npm run dev
   ```
4. Buka browser pada URL yang ditampilkan Vite (default: `http://localhost:5173`).
5. Web dashboard siap digunakan untuk login dan monitoring ringkasan perkebunan (`/api/v1/dashboard/summary`).

---

## 4. Cara Menjalankan Mobile App (Flutter)

Repository: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-mobile`

1. Buka terminal dan masuk ke direktori mobile:
   ```bash
   cd /Applications/XAMPP/xamppfiles/htdocs/durian-farm-mobile
   ```
2. Pilih target emulator atau perangkat fisik:
   - Daftar emulator:
     ```bash
     flutter emulators
     ```
   - Menjalankan emulator Android (misalnya Pixel 10 atau Medium Phone):
     ```bash
     flutter emulators --launch Pixel_10
     ```
3. Jalankan aplikasi Flutter:
   ```bash
   flutter run
   ```
4. **Konfigurasi URL API pada Aplikasi Mobile**:
   - Jika menggunakan **Android Emulator**: gunakan base URL default `http://10.0.2.2:8000` (alamat loopback host dari emulator Android).
   - Jika menggunakan **Perangkat Fisik (Physical Device)**: pastikan ponsel dan laptop berada dalam satu jaringan Wi-Fi, lalu masukkan IP LAN laptop Anda (misalnya `http://192.168.1.X:8000`).
   - Aplikasi mobile telah dilengkapi input interaktif Base URL pada layar login yang tersimpan di storage lokal.

---

## 5. Akun Demo yang Tersedia di Database

Seluruh akun demo telah diverifikasi keberadaannya dan dalam status **Aktif (`is_active = 1`)** pada database lokal `durian_farm_db`:

| Email Akun | Nama Pengguna | Role yang Diberikan | Kanal Akses |
| :--- | :--- | :--- | :--- |
| `superadmin@durianfarm.test` | Super Administrator | `super_admin` | Web Dashboard, Filament Admin (`/admin`) |
| `admin@durianfarm.test` | Administrator Perkebunan | `super_admin`, `admin` | Web Dashboard, Filament Admin (`/admin`) |
| `admin_kebun@durianfarm.test` | Admin Operasional Perkebunan | `admin` | Web Dashboard, Filament Admin (`/admin`) |
| `manager@durianfarm.test` | Ir. Bambang Santoso (Pengelola) | `plantation_manager` | Web Dashboard, Filament Admin (`/admin`) |
| `pemilik@durianfarm.test` | H. Rahmat Hidayat (Pemilik Kebun) | `owner` | Web Dashboard, Filament Admin (`/admin`) |
| `petani@durianfarm.test` | Suryono (Petani Lapangan) | `farmer` | Mobile App, Web API |
| `desa@durianfarm.test` | Aparatur Pemdes Cikidang | *(Belum memiliki role)* | Web API (Perlu penetapan role `pemerintah_desa`) |
| `tenagakerja@durianfarm.test` | Budi Santoso (Tenaga Kerja) | *(Belum memiliki role)* | Mobile App (Perlu penetapan role `tenaga_kerja`) |

> [!NOTE]
> Kredensial password akun demo mengikuti standar rahasia pengembangan lokal yang telah didaftarkan pada Seeder dan pengujian sistem. Jangan menyebarkan password rahasia ke dalam berkas dokumentasi publik.

---

## 6. Status Data Awal (Baseline Data)

Berdasarkan discovery aktual pada database `durian_farm_db`, data operasional awal telah terisi sebagai berikut:
- **Wilayah Administrasi**: 6 Desa (`villages`), 4 Blok Perkebunan (`blocks`), 3 Kebun Durian (`gardens`).
- **Data Pohon & Master**: 9 Pohon (`trees`), 8 QR Code Pohon (`tree_qr_codes`), 3 Varietas Durian (`durian_varieties`), 2 Kategori Produk (`product_categories`), 3 Produk Pertanian (`agricultural_products`).
- **Personil & Penugasan**: 2 Petani (`farmers`), 1 Pemilik (`owners`), 2 Penugasan Blok-Petani (`block_farmers`), 5 Penugasan Kebun-Petani (`garden_farmers`), 2 Kepemilikan Kebun (`garden_owners`).
- **Data Transaksional/Aktivitas**: 1 Catatan Pengukuran Pohon (`tree_measurements`), 1 Catatan Pemupukan (`fertilization_records`), 60 Log Audit Sistem (`audit_logs`).
- **Data Siap Uji**: Belum ada data sesi panen (`harvest_sessions`), catatan panen (`harvest_records`), atau telemetri IoT (`iot_telemetry`), sehingga aman digunakan untuk mendemonstrasikan alur input data baru maupun sinkronisasi offline.

---

## 7. Langkah Troubleshooting Umum

### A. Error: `SQLSTATE[HY000] [2002] Connection refused`
- **Penyebab**: Layanan MariaDB/MySQL XAMPP belum berjalan atau socket tertutup.
- **Solusi**: Buka `manager-osx.app` XAMPP, pilih tab **Manage Servers**, lalu klik **Start** pada layanan MySQL Database. Atau periksa ketersediaan port via terminal:
  ```bash
  nc -zv 127.0.0.1 3306
  ```

### B. Error CORS pada Web Frontend (`durian-farm-web`)
- **Penyebab**: Browser memblokir request lintas origin (`localhost:5173` ke `127.0.0.1:8000`).
- **Solusi**: Konfigurasi CORS backend pada `config/cors.php` telah diatur untuk mengizinkan request API (`paths => ['api/*', 'sanctum/csrf-cookie']`, `allowed_origins => ['*']`). Pastikan Anda mengakses URL backend API dengan prefix `/api/v1/` dan backend Laravel dalam kondisi aktif.

### C. Error Koneksi pada Android Emulator (`Connection refused` / `SocketException`)
- **Penyebab**: Android emulator memperlakukan `127.0.0.1` sebagai loopback internal emulator itu sendiri, bukan komputer host.
- **Solusi**: Pada layar login aplikasi mobile, ubah kolom Server URL menjadi:
  ```text
  http://10.0.2.2:8000
  ```
  Konfigurasi `network_security_config.xml` pada build debug telah mengizinkan trafik HTTP lokal ke `10.0.2.2`.
