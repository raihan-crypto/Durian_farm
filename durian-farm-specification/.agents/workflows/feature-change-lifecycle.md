# Runbook: Feature Change Lifecycle (Cross-Repository)

> **Tipe**: Konvensi dokumentasi internal proyek (referensi operasional). Untuk aktivasi otomatis di Google Antigravity, gunakan skill `.agents/skills/cross-repo-change-management/SKILL.md`.

## Alur Kerja

```mermaid
flowchart TD
    A["Permintaan Bahasa Sehari-hari"] --> B["Klasifikasi Perubahan (Small / Medium / Large / Breaking)"]
    B -->|Small| C["Implementasi Langsung + Test"]
    B -->|Medium / Large / Breaking| D["Baca Spec & Verifikasi Kode Aktual"]
    D --> E["Susun Impact Analysis (DB, API, Web, Mobile, Security)"]
    E --> F["Tentukan Repo Terdampak & Implementation Plan"]
    F --> G{"Risiko Tinggi / Schema / Breaking?"}
    G -->|Ya| H["Minta Persetujuan Eksplisit Pengguna"]
    G -->|Tidak| I["Implementasi Bertahap per Repo"]
    H -->|Disetujui| I
    I --> J["Perbarui Dokumentasi di durian-farm-specification"]
    C --> K["Jalankan Automated Tests & Static Analysis"]
    J --> K
    K --> L["Laporkan Perubahan, Hasil Test & Residual Risks"]
```

## Contoh Penerapan

**Permintaan**: *"Ubah fitur pencatatan panen agar mendukung kualitas buah, berat bersih, dan harga jual."*

1. **Klasifikasi**: `Large` (memengaruhi skema DB `harvest_records`/`harvest_details`, API `/api/v1`, Filament, dan Flutter offline sync).
2. **Analisis Ruang Lingkup**: Perhatikan apakah *harga jual* memicu perluasan ruang lingkup keuangan/penjualan; konfirmasi ke pengguna sebelum menambah fitur akuntansi penuh.
3. **Impact Analysis**: Evaluasi kolom additive, backward compatibility payload sync mobile lama, validasi input, dan otorisasi.
4. **Gate Persetujuan**: Sajikan Impact Analysis & Implementation Plan untuk disetujui pengguna sebelum membuat migration atau mengubah kode.
5. **Eksekusi**: Update spec -> migration & backend API -> mobile offline sync -> tests -> laporan akhir.
