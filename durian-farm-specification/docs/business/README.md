# Business Requirements & Business Rules

> **Status**: `VERIFIED` (Disinkronkan dari audit kode aktual `durian-farm-api` @ `e1cd11c` pada `2026-11-25`)

## Daftar Dokumen

- [`BUSINESS_RULES.md`](./BUSINESS_RULES.md) — Spesifikasi aktor, 5 role aktif (+ 3 legacy), 12 modul bisnis, aturan penomoran wilayah & NIK pohon, workflow approval blok, siklus hidup data, dan gap implementasi terverifikasi.
- [`BUSINESS_RULES_PRODUCT_DRAFT.md`](./BUSINESS_RULES_PRODUCT_DRAFT.md) — Usulan aturan bisnis dari inventaris produk terbaru; mencatat perubahan dan konflik yang perlu diputuskan sebelum implementasi, tanpa menggantikan aturan `VERIFIED`.
- [`PRD_SISTEM_DURIAN_FARM.md`](./PRD_SISTEM_DURIAN_FARM.md) — PRD menyeluruh `DRAFT` yang merangkum fungsi sistem menjadi blueprint produk lintas teknologi dari inventaris fitur dan spesifikasi yang tersedia.
- [`PRD_KEBUN_DAN_WILAYAH.md`](./PRD_KEBUN_DAN_WILAYAH.md) — PRD fitur `DRAFT` untuk onboarding owner, daftar/detail “Kebun Saya”, pencarian, pengelolaan kebun, dan scoping akses. Usulan ini belum menggantikan PRD dasar dan membutuhkan review dampak sebelum implementasi.
- [`PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md`](./PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md) — PRD `DRAFT` untuk perubahan struktur sidebar web dan susunan dashboard, tanpa mengubah aturan permission atau sumber data.
- [`PRD_TERRITORY_GARDEN_DARKMODE_UPDATE.md`](./PRD_TERRITORY_GARDEN_DARKMODE_UPDATE.md) — PRD `DRAFT` untuk pilihan administratif Banyumas, detail Desa/Blok/Kebun, soft delete dan restore, generator kode, serta pembaruan warna dark mode.
- [`PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS.md`](./PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS.md) — PRD `DRAFT` untuk posisi aksi tambah, stabilitas sidebar, pengurangan menu redundan, kode varietas/pohon, aktivitas, panen, dan konsolidasi Role & Permission.

## Sumber Bukti Utama

- Laporan Audit: [`../development/PHASE_2_BUSINESS_LOGIC_AUDIT.md`](../development/PHASE_2_BUSINESS_LOGIC_AUDIT.md)
- Repository Backend: `durian-farm-api` @ `e1cd11c` (`database/seeders/RbacSeeder.php`, `RoleRedesignSeeder.php`, `app/Services/*.php`, `app/Http/Controllers/Api/V1/*.php`).
