# Standard: Security Governance (Security by Design)

Baseline keamanan saat ini mengacu pada hasil **Security Sprint 1 (RSK-01 s/d RSK-08)** dan **Security Sprint 2 (VULN-01 s/d VULN-08 + Post-Audit Fixes)** pada commit `e1cd11c` di `durian-farm-api`.

## 1. Kontrol Keamanan Wajib

1. **Autentikasi & Sesi**:
   - Backend API menggunakan Laravel Sanctum dengan masa berlaku token dan pencabutan token saat logout.
   - Mobile menyimpan kredensial sesi melalui platform secure vault (`flutter_secure_storage`) tanpa silent fallback ke plaintext.
2. **Otorisasi, RBAC & Hierarki Role**:
   - Bedakan autentikasi, permission RBAC, dan territorial scoping (`TerritoryScopeService`).
   - Penugasan role dan permission wajib mematuhi `RoleHierarchyService` dan validasi server-side (admin non-super-admin dilarang menaikkan hak akses melebihi hak miliknya sendiri).
3. **Multi-Tenancy & Isolasi Organisasi**:
   - Data antar organisasi (`organization_id`) tidak boleh bocor melalui API, Filament, export, cache, antrean job, atau endpoint publik.
4. **Endpoint Publik (QR Code)**:
   - Halaman/endpoint QR publik hanya boleh mengekspos data pohon yang diizinkan, dan dilarang menampilkan data pribadi pemilik/petani atau data internal.
   - Deaktivasi QR di server wajib mencabut token QR lokal di aplikasi mobile pada sinkronisasi delta berikutnya.
5. **Integritas Data & Audit Trail**:
   - Perubahan penting, restore, dan penghapusan permanen wajib dicatat di `AuditLog` (tanpa menyimpan password/token/secret).
   - Penghapusan permanen (`forceDelete` / pruning) wajib memeriksa dependensi anak terlebih dahulu dan menghapus file media fisik hanya setelah transaksi database commit.
6. **Offline Queue Isolation**:
   - Antrean sinkronisasi lokal SQLite wajib terikat pada `owner_user_id` untuk mencegah kontaminasi lintas akun saat pergantian pengguna di perangkat yang sama.
7. **Larangan Secret**:
   - Dilarang keras menyimpan `.env`, API key, password, token, atau private key di dalam Git atau dokumentasi.
