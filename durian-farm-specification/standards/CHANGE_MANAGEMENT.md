# Standard: Change Management (Flexible Enterprise Architecture)

Standar ini menjaga keseimbangan antara **kecepatan pengembangan** dan **keamanan arsitektur lintas repository**.

## 1. Klasifikasi Perubahan

| Kategori | Contoh | Dokumen Wajib | Persetujuan Sebelum Implementasi |
|---|---|---|---|
| **Small** | Fix bug lokal, perbaikan typo, penyesuaian copy UI, penambahan unit test tanpa ubah kontrak. | Tidak perlu template formal (cukup laporan ringkas & hasil test). | Tidak wajib (kecuali menyentuh area sensitif). |
| **Medium** | Tambah field opsional (additive/nullable) pada API & UI, tambah filter/pencarian, optimasi query/index. | Impact Analysis ringkas + update spec terdampak. | Wajib jika menambah migration atau menyentuh keamanan. |
| **Large** | Fitur lintas modul/repo (misal perluasan data panen di DB + API + Filament + Mobile offline sync), penambahan entitas baru. | Change Request + Impact Analysis + Implementation Plan + Cross-Repo Change Report. | **Wajib** sebelum implementasi. |
| **Breaking** | Perubahan/penghapusan field API `/api/v1`, perubahan autentikasi/RBAC/multi-tenancy, perubahan struktur SQLite lokal, penghapusan/modifikasi kolom DB berisi data. | Semua dokumen `Large` + ADR + Security Review + Rencana Migrasi & Rollback. | **Wajib Eksplisit** sebelum eksekusi. |

## 2. Alur Eksekusi Standar

1. Pahami permintaan pengguna & klasifikasikan (`Small`/`Medium`/`Large`/`Breaking`).
2. Baca spesifikasi terkait dan verifikasi kode aktual pada repo target.
3. Jalankan Impact Analysis (untuk `Medium`/`Large`/`Breaking`).
4. Tentukan repository terdampak saja.
5. Minta persetujuan jika masuk kategori berisiko tinggi (`Large`, `Breaking`, schema DB, keamanan).
6. Implementasikan bertahap: Spec -> Backend/DB -> Web/Mobile.
7. Perbarui dokumentasi dan jalankan automated tests.
8. Laporkan hasil perubahan, bukti test, dan *residual risks*.
