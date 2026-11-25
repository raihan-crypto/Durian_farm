# Daily Milestone Report — Rapid Development Milestone

- **Tanggal**: `2026-11-25`
- **Specification Baseline**: `0.2.0-baseline-sync` (`45ed91b`)
- **Cakupan Milestone**: **Foundation & Vertical Slice Awal** (bukan penyelesaian seluruh aplikasi Web maupun Mobile)
- **Status Milestone**: **FOUNDATION & INITIAL AUTH VERTICAL SLICE ACHIEVED** *(dengan item `NOT_VERIFIED` & `PENDING` yang dicatat eksplisit)*

---

## 1. Matriks Status 4 Repository (Implemented vs Automated Test vs Code Review vs Live-Verified vs `NOT_VERIFIED`)

| Repository | Branch / HEAD | Implemented | Automated Test & Static Check | Live-Verified | `NOT_VERIFIED` / `PENDING` |
|---|---|---|---|---|---|
| `durian-farm-specification` | `main` @ `45ed91b` (`SPEC_VERSION`: `0.2.0-baseline-sync`) | Baseline Phase 2 ter-commit + 6 laporan milestone/koordinasi (untracked) | Markdown & internal links: **PASS** (`0` broken links, `0` cross-repo relative links) | N/A | Sinkronisasi status `SEC-01`..`SEC-08` ke dokumen baseline & `CROSS_REPO_DEPENDENCIES.md` (menunggu commit backend/web/mobile); `MOBILE_SQLITE_SCHEMA.md` (`NOT_VERIFIED`) |
| `durian-farm-api` | `main` @ `e1cd11c` (+ 9 modified & 3 untracked uncommitted) | `SEC-01`..`SEC-08` diimplementasikan & **`VERIFIED`** via final review; `BASE-02` diinvestigasi (belum dieksekusi) | **Full regression: `162/162` PASS (`1.179` assertions)**; **Security Sprint 3: `10/10` PASS** (`SEC-01`..`SEC-08`); **Laravel Pint: PASS**; **`git diff --check`: PASS** | Live HTTP auth vertical slice via `php -S 127.0.0.1:8099` (SQLite terisolasi): **PASS** | **MariaDB live (`NOT_VERIFIED`)**; **`BASE-02` rotasi `APP_KEY` (`PENDING`)** |
| `durian-farm-web` | `main` (**UNBORN**, belum ada commit/remote) | Foundation Vite + React + TS, API client `/api/v1`, `sessionStorage` token, `LoginPage`, `DashboardPage` *(bukan penyelesaian seluruh aplikasi web)* | `npm run typecheck`: **PASS** (`0` errors); `npm run build`: **PASS** (`539ms`, `0` npm vulns); unit/component test belum ada | **Belum** | Integrasi browser live (`NOT_VERIFIED`); CORS backend (`NOT_VERIFIED`); artefak `tsconfig.tsbuildinfo` perlu masuk `.gitignore` |
| `durian-farm-mobile` | `main` (**UNBORN**, belum ada commit/remote) | Ekstraksi standalone dari `durian-farm-api/mobile/` + `fetchMe`/`fetchDashboardSummary` + live auth test *(bukan penyelesaian seluruh aplikasi mobile)* | `flutter test`: **18/18 PASS** (`4s`) | Live HTTP auth vertical slice (`login` -> secure vault -> `/auth/me` & `/dashboard/summary` -> `logout` -> revoked `401` -> invalid creds `401`): **1/1 PASS** | Build APK/iOS di perangkat fisik/emulator (`NOT_VERIFIED`); integrasi live seluruh fitur domain (`NOT_VERIFIED`); folder lama `durian-farm-api/mobile/` belum dihapus |

---

## 2. Laporan Detail Terkait (Paket Dokumentasi Milestone)

- [BACKEND_STABILIZATION_REPORT.md](./BACKEND_STABILIZATION_REPORT.md)
- [WEB_FOUNDATION_REPORT.md](./WEB_FOUNDATION_REPORT.md)
- [MOBILE_FOUNDATION_REPORT.md](./MOBILE_FOUNDATION_REPORT.md)
- [SPECIFICATION_MILESTONE_COORDINATION_REPORT.md](./SPECIFICATION_MILESTONE_COORDINATION_REPORT.md) *(tetap ditautkan dan disertakan dalam paket commit dokumentasi milestone agar tautan internal tetap valid)*

---

## 3. Pekerjaan yang Masih Tertunda (Menunggu Persetujuan / Fase Berikutnya)

1. **`BASE-02` (`PENDING`)**: Keputusan rotasi `APP_KEY`, pembaruan `.gitignore`, dan opsi Git history scrubbing di `durian-farm-api`.
2. **Web Hygiene & Live Verification**: Tambahkan `tsconfig.tsbuildinfo` ke `durian-farm-web/.gitignore`, lalu verifikasi browser live & CORS.
3. **Mobile Device/Emulator Build**: Verifikasi build APK/iOS pada perangkat/emulator; pertahankan `durian-farm-api/mobile/` hingga `durian-farm-mobile` memiliki initial commit & remote resmi.
4. **Git Commits**: Belum ada commit/push baru pada keempat repository (menunggu review & persetujuan eksplisit pengguna).
