# Impact Analysis: <Judul Perubahan>

- **Referensi CR**: `CR-YYYY-MM-DD-XXX`
- **Tingkat Risiko**: `Low | Medium | High | Critical`
- **Tanggal**: `YYYY-MM-DD`

## 1. Analisis Dampak per Lapisan

| Lapisan | Terdampak? | Ringkasan Dampak | Risiko & Mitigasi |
|---|---|---|---|
| **Business Rules** | Ya / Tidak | ... | ... |
| **Database MariaDB** | Ya / Tidak | Additive / Non-additive? Composite FK? | ... |
| **Database SQLite Mobile** | Ya / Tidak | Perlu `onUpgrade` non-destruktif? | ... |
| **API `/api/v1` & Sync** | Ya / Tidak | Backward-compatible? Cursor/Tombstone? | ... |
| **Filament / Web** | Ya / Tidak | Resource / Policy / Blade publik? | ... |
| **Mobile Flutter** | Ya / Tidak | UI / Offline Queue / Conflict handling? | ... |
| **Security & Tenant** | Ya / Tidak | RBAC / `organization_id` / Audit log? | ... |

## 2. Backward Compatibility
Jelaskan bagaimana klien mobile yang sudah terpasang di lapangan tetap bekerja sebelum update aplikasi.

## 3. Strategi Rollback
Langkah aman membatalkan perubahan tanpa kehilangan data operasional.

## 4. Repository yang Benar-Benar Perlu Diubah
Daftar eksplisit repository yang akan disentuh dan alasan mengapa repository lain tidak diubah.
