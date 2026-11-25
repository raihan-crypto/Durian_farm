# Standard: Cross-Repository Impact Analysis

Impact Analysis wajib dilakukan sebelum implementasi perubahan kategori `Medium`, `Large`, atau `Breaking`.

## Dimensi Wajib yang Dianalisis

1. **Domain & Business Rules**:
   - Dampak pada hierarki wilayah (`Village -> Block -> Garden -> Tree`), riwayat historis (pengukuran/aktivitas/panen), dan batasan ruang lingkup proyek.
2. **Database (MariaDB & Mobile SQLite)**:
   - Apakah migration bersifat *additive* (aman bagi data lama)?
   - Apakah memengaruhi composite foreign key (contoh: `trees(id, garden_id)`, `harvest_records`)?
   - Apakah memerlukan upgrade schema SQLite non-destruktif di mobile?
3. **API Contract (`/api/v1`)**:
   - Apakah *backward-compatible* dengan versi aplikasi mobile yang sudah terpasang di lapangan?
   - Dampak pada validasi Form Request, Eloquent API Resource, pagination, rate limiting, dan sinkronisasi (`bootstrap`, `pull`, `changes`, `push`).
4. **Web & Admin Dashboard**:
   - Dampak pada Filament Resources, Pages, Policies, dan halaman publik Blade (termasuk QR pohon).
5. **Mobile Offline-First**:
   - Dampak pada SQLite lokal, antrean sinkronisasi (`sync_queue`, `photo_queue`), deteksi konflik, dan idempotency.
6. **Keamanan & Isolasi Data**:
   - Dampak pada multi-tenancy (`organization_id`), territorial scoping, RBAC, `RoleHierarchyService`, audit log, dan privasi endpoint publik.
7. **Strategi Rollback & Risiko**:
   - Langkah pemulihan aman jika terjadi kegagalan saat deployment tanpa menghilangkan data operasional.
