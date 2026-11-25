# Mobile Foundation Report (`durian-farm-mobile`)

- **Tanggal**: `2026-11-25`
- **Repository**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-mobile` (Git initialized, branch `main`, **UNBORN** — belum ada commit dan belum ada remote)
- **Sumber Ekstraksi**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-api/mobile/` *(folder lama `durian-farm-api/mobile/` dipertahankan utuh dan **belum dihapus**)*
- **Specification Baseline**: `0.2.0-baseline-sync`
- **Stack**: Flutter SDK (`/usr/local/bin/flutter`), Dart `^3.14.0`, `http`, `sqflite`, `flutter_secure_storage`, `shared_preferences`, `connectivity_plus`, `mobile_scanner`, `image_picker`
- **Cakupan Saat Ini**: **Standalone foundation + verified initial authentication vertical slice** (bukan klaim penyelesaian seluruh fitur aplikasi mobile terhadap live backend)

---

## 1. Apa yang Dikerjakan

1. Ekstraksi bersih dari `durian-farm-api/mobile/` ke repository standalone `durian-farm-mobile` (mengecualikan artefak build `build/`, `.dart_tool/`, `.idea/`, `.DS_Store`) dan inisialisasi Git (`main`).
2. Menambahkan method `fetchMe()` (`GET /api/v1/auth/me`) dan `fetchDashboardSummary()` (`GET /api/v1/dashboard/summary`) pada `lib/data/services/api_client.dart` sesuai kontrak `API_CONTRACTS_V1.md`.
3. Mempertahankan arsitektur offline-first & security hardening existing:
   - `SessionStorage` dengan `PlatformSecureVault` (`flutter_secure_storage` Android Keystore / iOS Keychain) tanpa plaintext fallback.
   - `LocalDatabase` SQLite v2 non-destruktif (`villages`, `blocks`, `gardens`, `durian_varieties`, `product_categories`, `agricultural_products`, `trees`, `harvest_seasons`, `harvest_sessions`, `sync_queue`, `photo_queue`).
   - `OfflineSyncRepository` (bootstrap, delta pull dengan cursor & tombstones, batch push idempotent, multi-user queue isolation).
   - Layar UI existing (`LoginScreen`, `DashboardScreen`, `TreeListScreen`, `TreeDetailScreen`, `ActivityFormScreen`, `QrScannerScreen`, `SyncQueueScreen`).
4. Menambahkan real HTTP vertical slice integration test (`test/auth_vertical_slice_live_test.dart`).

---

## 2. File yang Dibuat / Diperbarui

- Ekstraksi proyek Flutter dari `durian-farm-api/mobile/` ke `durian-farm-mobile/`.
- Diperbarui: `lib/data/services/api_client.dart` (+`fetchMe`, +`fetchDashboardSummary`).
- Baru: `test/auth_vertical_slice_live_test.dart`.

---

## 3. Pengujian & Hasil Terverifikasi

| Suite | Command | Exit Code | Hasil |
|---|---|---|---|
| Dependency Resolution | `flutter pub get` | `0` | **PASS** |
| Unit, Widget & Security Tests | `flutter test` (`widget_test.dart`, `offline_sync_repository_test.dart`, `security_hardening_vuln_test.dart`) | `0` | **PASS — `18/18` tests passed** (`4s`) |
| Live Mobile <-> Backend Auth Vertical Slice | `flutter test test/auth_vertical_slice_live_test.dart --reporter=expanded` terhadap `php -S 127.0.0.1:8099` (SQLite terisolasi) | `0` | **PASS — `1/1` live integration test passed** (`3s`) |

### Bukti 6 Kriteria Vertical Slice Autentikasi (Live HTTP)
1. Mobile `ApiClient` terhubung ke backend lokal `/api/v1` — **PASS**.
2. `AuthRepository.login()` berhasil dengan akun pengujian sementara (`tenaga_kerja`) — **PASS**.
3. Token tersimpan di `SessionStorage` secure vault (`durian_auth_session_secure`) dan tidak tertulis di plaintext `SharedPreferences` — **PASS**.
4. Endpoint terautentikasi `GET /api/v1/auth/me` dan `GET /api/v1/dashboard/summary` mengembalikan `200 OK` (`success: true`) — **PASS**.
5. `AuthRepository.logout()` mencabut token di server (`POST /api/v1/auth/logout`), menghapus vault lokal, dan pemanggilan ulang `/auth/me` dengan token lama ditolak `401 Unauthorized` — **PASS**.
6. Login dengan password salah menghasilkan `ApiException(statusCode: 401)` — **PASS**.

---

## 4. Item `NOT_VERIFIED` & Pekerjaan Belum Selesai

- **Build APK / iOS pada Perangkat Fisik atau Emulator**: **`NOT_VERIFIED`** (verifikasi saat ini dijalankan pada Flutter VM test runner + live HTTP server lokal).
- **Integrasi Live Seluruh Fitur Domain** (sync push/pull live terhadap MariaDB, upload foto live, QR scanner kamera perangkat): **`NOT_VERIFIED`**.
- **Folder Lama `durian-farm-api/mobile/`**: **Belum dihapus** dan tetap dipertahankan sampai `durian-farm-mobile` memiliki initial commit dan remote resmi.
- **Commit Hash**: Belum di-commit (`UNBORN`, menunggu persetujuan eksplisit).
