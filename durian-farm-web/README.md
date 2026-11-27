# Durian Farm Web (`durian-farm-web`)

Frontend web terpisah (Vite + React 19 + TypeScript) yang mengonsumsi REST API `/api/v1` dari `durian-farm-api` sesuai spesifikasi `durian-farm-specification` (`0.2.0-baseline-sync`).

## Rute Halaman Web

| Path Web | Akses | Deskripsi | Endpoint API Terkait |
| :--- | :--- | :--- | :--- |
| `/` | Publik (Guest & Login) | Landing Page utama + widget pelacakan QR pohon publik | `GET /api/v1/public/trees/{token}` |
| `/t/{token}` | Publik (Guest & Login) | Landing Page dengan auto-lookup info publik pohon berdasarkan token QR | `GET /api/v1/public/trees/{token}` |
| `/login` | Guest (redirect ke `/dashboard` jika sudah login) | Halaman autentikasi pengguna | `POST /api/v1/auth/login` |
| `/dashboard` | Terlindungi (`auth:sanctum`) | Dashboard ringkasan wilayah, status pohon, varietas, aktivitas 30 hari & panen | `GET /api/v1/auth/me`, `GET /api/v1/dashboard/summary`, `POST /api/v1/auth/logout` |

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

## Verifikasi

```bash
npm run typecheck
npm test
npm run build
```
