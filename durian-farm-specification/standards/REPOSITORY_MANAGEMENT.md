# Standard: Repository Management

## 1. Peta Ekosistem Repository

| Repository | Tanggung Jawab Utama | Status |
|---|---|---|
| `durian-farm-specification` | Single Source of Truth: business requirements, business rules, arsitektur, ERD/DB dictionary, API contracts, standar keamanan/coding/testing, ADR, change management. | Aktif (Foundation Phase) |
| `durian-farm-api` | Backend REST API `/api/v1`, Admin Panel Filament 5, Public Web Blade (QR Tree), MariaDB migrations, Sanctum, Custom Eloquent RBAC. *(Saat ini juga masih memuat folder `mobile/` hingga ekstraksi resmi dilakukan).* | Aktif (Baseline `e1cd11c`) |
| `durian-farm-web` | Frontend Web terpisah apabila suatu saat dipisahkan dari backend Laravel. | Belum Dibuat (Planned) |
| `durian-farm-mobile` | Aplikasi Mobile Petani Offline-First (Flutter + SQLite) setelah dipisahkan dari `durian-farm-api/mobile`. | Belum Dibuat (Planned) |

---

## 2. Sumber Kebenaran per Domain (Authoritative Truth)

| Domain | Sumber Kebenaran Utama | Catatan Verifikasi |
|---|---|---|
| Business Requirements & Business Rules | `durian-farm-specification/docs/business/` | Jika berstatus `PENDING_AUDIT`, wajib verifikasi ke kode & dokumentasi di `durian-farm-api`. |
| Architecture & ADR | `durian-farm-specification/docs/architecture/`, `docs/adr/` | Keputusan lintas repo selalu dicatat di repo specification. |
| API Contracts (`/api/v1` & Sync) | `durian-farm-specification/docs/api/` | Jika `PENDING_AUDIT`, verifikasi terhadap `routes/api.php`, Form Requests, dan Resources di `durian-farm-api`. |
| Security & Governance Standards | `durian-farm-specification/standards/`, `docs/security/` | Mengikat seluruh repository. |
| Implementasi Aktual, Schema Berjalan & Hasil Test | Repository implementasi (`durian-farm-api`, dst.) | Fakta runtime (tabel MariaDB, migration, test) selalu diverifikasi langsung di repo implementasi. |

---

## 3. Aturan Kepemilikan & Dependensi

1. **Arah Dependensi**:
   - `durian-farm-specification` tidak bergantung pada source code repo mana pun, tetapi menjadi acuan bagi `api`, `web`, dan `mobile`.
   - `durian-farm-web` dan `durian-farm-mobile` hanya berkomunikasi dengan backend melalui kontrak REST API `/api/v1` yang terdokumentasi.
2. **Isolasi Perubahan**:
   - Perubahan fitur hanya boleh menyentuh repository yang terdampak.
   - Jangan memindahkan atau memecah `durian-farm-api/mobile` secara sepihak tanpa ADR dan rencana migrasi tersendiri.

---

## 4. Protokol Ketersediaan Multi-Workspace (4 Skenario)

AI **tidak boleh mengasumsikan** seluruh repository selalu tersedia dalam satu workspace atau dapat diakses oleh sandbox.

### Skenario 1 — Specification + API Tersedia
- **Mode**: `Full Cross-Repo Mode`.
- **Prosedur**: Periksa `SPEC_VERSION` dan commit baseline `durian-farm-api`, baca spesifikasi relevan, verifikasi kode aktual, lakukan Impact Analysis (untuk `Medium`/`Large`/`Breaking`), minta persetujuan jika berisiko tinggi, implementasikan secara bertahap, sinkronkan spesifikasi, dan jalankan test suite.

### Skenario 2 — Specification Tersedia, API Tidak Tersedia
- **Mode**: `Spec-Draft Mode`.
- **Prosedur**:
  - AI hanya boleh menyusun **Draft** (Draft Change Request, Draft Feature Spec, Preliminary Impact Analysis) dan wajib menandainya dengan status `UNVERIFIED_AGAINST_CODE`.
  - AI **dilarang** mengarang nama tabel, kolom, relasi, atau endpoint dari `durian-farm-api` maupun mengklaim implementasi telah siap dijalankan.
  - Keputusan teknis atau perubahan yang bergantung pada kode aktual **wajib ditunda** hingga repo `durian-farm-api` dapat diakses atau pengguna memberikan informasi terverifikasi.

### Skenario 3 — API Tersedia, Specification Tidak Tersedia
- **Mode**: `Implementation-Only Mode`.
- **Prosedur**:
  - AI bekerja mengikuti `AGENTS.md` lokal di `durian-farm-api` serta tetap mematuhi prinsip backward compatibility dan keamanan.
  - Untuk perubahan `Medium`, `Large`, atau `Breaking`, AI wajib menyatakan keterbatasan bahwa spesifikasi pusat tidak tersedia, lalu meminta klarifikasi/persetujuan pengguna sebelum perubahan berisiko.
  - Laporan akhir wajib menyertakan bagian **`Pending Specification Sync`** berisi daftar kontrak/aturan yang perlu disinkronkan ke `durian-farm-specification`.

### Skenario 4 — Versi Spesifikasi atau Compatibility Level Berbeda Antar-Repository
- **Mode**: `Version-Aware Compatibility Mode`.
- **Prosedur**:
  - Periksa `SPEC_VERSION` di root `durian-farm-specification` dan bandingkan dengan referensi versi spesifikasi di repository target (misal pada dokumentasi atau manifest repo target).
  - **Jika metadata versi belum tersedia di repo target**, AI wajib menyatakan statusnya sebagai **`UNKNOWN`** (dilarang menebak atau menganggap cocok).
  - Evaluasi apakah perubahan masih berada dalam *Compatibility Window* (Bagian 5) sebelum melanjutkan.

---

## 5. `SPEC_VERSION`, Compatibility Window & Decision Gate

### Mekanisme `SPEC_VERSION` (Sederhana & Praktis)
- Versi spesifikasi disimpan sebagai satu baris SemVer pada file root [`../SPEC_VERSION`](../SPEC_VERSION) (saat ini `0.1.0-foundation`).
  - `PATCH` (`0.1.x`): Klarifikasi redaksi atau perbaikan typo tanpa mengubah kontrak.
  - `MINOR` (`0.x.0`): Penambahan field/endpoint bersifat *additive* dan *backward-compatible*.
  - `MAJOR` (`x.0.0`): *Breaking change* terhadap kontrak API, struktur data, atau protokol sinkronisasi.
- Setiap audit atau sinkronisasi spesifikasi tetap mencatat hash commit repo implementasi target (contoh: `e1cd11c` pada `durian-farm-api`).

### Compatibility Window
- Backend `/api/v1` wajib mempertahankan *backward compatibility* minimal terhadap **1 versi `MINOR` sebelumnya** (dan seluruh `PATCH` pada `MAJOR` yang sama) untuk melindungi aplikasi mobile offline (`durian-farm-mobile`) yang masih beroperasi di lapangan sebelum update.
- Repository klien yang menggunakan versi spesifikasi lebih lama tetap dilayani dengan field default/opsional sampai periode deprecate disetujui secara eksplisit melalui ADR.

### Decision Gate (Kapan Lanjut, Klarifikasi, atau Berhenti)

| Kondisi | Keputusan AI |
|---|---|
| Perubahan `Small`, atau `MINOR` additive dengan `SPEC_VERSION` cocok dan tidak melanggar compatibility window | **Boleh Lanjut** sesuai alur standar. |
| Status versi repo target `UNKNOWN`, dokumen target `PENDING_AUDIT`, ada drift antara spec vs kode, atau perubahan `Large`/`Breaking`/schema DB/keamanan | **Wajib Minta Klarifikasi / Persetujuan** sebelum eksekusi perubahan. |
| Perubahan mengancam integritas data MariaDB/SQLite, memutus kompatibilitas klien mobile aktif tanpa rencana migrasi, atau melemahkan RBAC/multi-tenancy | **HENTIKAN (STOP)** dan laporkan risiko beserta opsi mitigasi kepada pengguna. |
