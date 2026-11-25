# Security Review: <Judul Perubahan / Modul>

- **Referensi CR / PR**: `<ID>`
- **Reviewer**: `<Nama / Peran>`
- **Tanggal**: `YYYY-MM-DD`
- **Verdict**: `APPROVED | APPROVED WITH OBSERVATIONS | BLOCKED`

## 1. Checklist Keamanan
- [ ] Autentikasi Sanctum & status aktif akun tervalidasi di server.
- [ ] Otorisasi RBAC & `RoleHierarchyService` tidak dapat di-bypass via request manipulasi.
- [ ] Isolasi multi-tenant (`organization_id`) & `TerritoryScopeService` konsisten di seluruh query/API/Filament/cache.
- [ ] Validasi input ketat (Form Request / server-side rules) dan tidak mengembalikan HTTP 500 untuk payload malformed.
- [ ] Endpoint publik (QR) tidak membocorkan data pribadi pemilik/petani atau data internal.
- [ ] Tidak ada operasi penghapusan permanen tanpa dependency guard & audit log.
- [ ] Tidak ada secret, token, atau password di kode, log, atau dokumentasi.
- [ ] Penyimpanan mobile menggunakan platform secure vault tanpa silent plaintext fallback.

## 2. Temuan & Mitigasi
| ID | Severity | Temuan | Bukti (File & Baris) | Status |
|---|---|---|---|---|
| SEC-01 | ... | ... | ... | ... |

## 3. Residual Risks
Daftar risiko tersisa dan rekomendasi tindak lanjut.
