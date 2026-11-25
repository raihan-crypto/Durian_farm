# Feature Specification: <Nama Fitur>

- **ID**: `FEAT-XXXX`
- **Status**: `DRAFT | REVIEW | VERIFIED | DEPRECATED`
- **Tanggal**: `YYYY-MM-DD`
- **Modul Terkait**: `<Territory / Tree / Activity / Harvest / Sync / QR / Security>`
- **Repository Terdampak**: `[ ] specification  [ ] api  [ ] web  [ ] mobile`

## 1. Latar Belakang & Tujuan Bisnis
Jelaskan masalah bisnis yang diselesaikan dan hasil yang diharapkan.

## 2. Ruang Lingkup
- **In Scope**: ...
- **Out of Scope**: ...

## 3. Aktor, Role & Otorisasi
| Role | Hak Akses | Cakupan Data (Tenant / Territorial Scope) |
|---|---|---|
| `super_admin` | ... | ... |
| `admin` | ... | ... |
| `petani` | ... | ... |

## 4. Aturan Bisnis (Business Rules)
1. ...
2. ...

## 5. Kontrak Data & API
- **Perubahan Database (MariaDB / SQLite)**: ...
- **Endpoint `/api/v1`**: ...
- **Backward Compatibility**: ...

### 5.1 Perilaku Offline Sync & Strategi Konflik
- **Dampak pada SQLite Lokal**: `Tidak ada / Tambah kolom additive (onUpgrade) / Tabel baru`
- **Dampak pada Endpoint Sync (`bootstrap`, `pull`, `changes`, `push`)**: ...
- **Idempotency & Strategi Konflik**: `Client UUID / Append-only / Server-authoritative / Explicit state` (jelaskan alasan, jangan asal last-write-wins)

## 6. Kriteria Penerimaan (Acceptance Criteria)
- [ ] ...
- [ ] ...
