# Web Foundation Report (`durian-farm-web`)

- **Tanggal**: `2026-11-25`
- **Repository**: `/Applications/XAMPP/xamppfiles/htdocs/durian-farm-web` (Git initialized, branch `main`, **UNBORN** — belum ada commit dan belum ada remote)
- **Stack**: Vite `6.4.6`, React `19.1.0`, TypeScript `5.8.3`
- **Specification Baseline**: `0.2.0-baseline-sync` (`/api/v1`) — **0 endpoint backend baru dibuat**
- **Cakupan Saat Ini**: **Foundation & halaman autentikasi/dashboard awal** (bukan penyelesaian seluruh aplikasi web)

---

## 1. Apa yang Dikerjakan

1. Inisialisasi repository terpisah `durian-farm-web` (`git init`, branch `main`).
2. Konfigurasi environment berbasis Vite (`src/config/env.ts`, `.env.example`, `.gitignore` memblokir `.env` & `.env.*` kecuali `.env.example`).
3. Implementasi typed API client (`src/api/client.ts`) dengan `ApiError` terstruktur (401 auto-clear token, 403/422/429 & network error handling) untuk:
   - `POST /api/v1/auth/login`
   - `GET /api/v1/auth/me`
   - `POST /api/v1/auth/logout`
   - `GET /api/v1/dashboard/summary`
4. Penyimpanan token berbasis `sessionStorage` (`src/auth/tokenStorage.ts`) + React `AuthProvider` (`src/auth/AuthContext.tsx`).
5. Implementasi halaman awal: `LoginPage` (`src/pages/LoginPage.tsx`) dan `DashboardPage` (`src/pages/DashboardPage.tsx`).

---

## 2. File yang Dibuat & Temuan Artefak Build

- **Root**: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.env.example`, `.gitignore`, `README.md`
- **Source**: `src/vite-env.d.ts`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/config/env.ts`, `src/types/api.ts`, `src/auth/tokenStorage.ts`, `src/auth/AuthContext.tsx`, `src/api/client.ts`, `src/pages/LoginPage.tsx`, `src/pages/DashboardPage.tsx`
- **Temuan Artefak Untracked (`tsconfig.tsbuildinfo`)**: Ditemukan file `tsconfig.tsbuildinfo` di root `durian-farm-web` hasil eksekusi `tsc -b` yang saat ini belum tercantum di `.gitignore`. File tersebut perlu ditambahkan ke `.gitignore` (dan tidak di-commit) sebelum initial commit.

---

## 3. Pengujian & Hasil Terverifikasi

- **`npm install`**: **PASS** (`68` packages terpasang, **`0` vulnerabilities**).
- **`npm run typecheck` (`tsc --noEmit`)**: **PASS** (exit code `0`, `0` TypeScript errors).
- **`npm run build` (`tsc -b && vite build`)**: **PASS** (exit code `0`, bundle produksi terbangun dalam `539ms`: `dist/assets/index-BmIwCeUP.js`, `dist/assets/index-B4wnv7-A.css`).

---

## 4. Item `NOT_VERIFIED` & Pekerjaan Belum Selesai

- **Integrasi Browser Live (`durian-farm-web` <-> `durian-farm-api`)**: **`NOT_VERIFIED`** — belum diuji terhadap browser live maupun server API berjalan.
- **Konfigurasi CORS Backend (`http://localhost:5173`)**: **`NOT_VERIFIED`** — belum diverifikasi terhadap `durian-farm-api`.
- **Unit / Component Tests Web**: Belum ditambahkan (kandidat sprint Web berikutnya).
- **Fitur Domain Web Penuh** (manajemen wilayah, pohon, panen, laporan): Belum diimplementasikan; cakupan saat ini baru **foundation + auth/dashboard awal**.
- **Commit Hash**: Belum di-commit (`UNBORN`, menunggu review & persetujuan eksplisit).
