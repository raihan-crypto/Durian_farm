# Durian Farm Monorepo

Repository terpusat untuk ekosistem **Sistem Informasi Manajemen Perkebunan Durian**.

## Struktur Direktori

| Direktori | Deskripsi | Teknologi Utama |
| :--- | :--- | :--- |
| [`durian-farm-api`](./durian-farm-api) | Backend REST API (`/api/v1`), sinkronisasi offline, IoT ingest, dan panel admin (`/admin`) | Laravel 13, Filament 5, Sanctum 4, MariaDB |
| [`durian-farm-specification`](./durian-farm-specification) | Dokumentasi arsitektur, kontrak API, aturan bisnis, ERD, standar pengembangan, dan laporan audit | Markdown (`SPEC_VERSION`) |
| [`durian-farm-mobile`](./durian-farm-mobile) | Aplikasi mobile operasional lapangan dengan dukungan offline-first sync | Flutter, Dart |
| [`durian-farm-web`](./durian-farm-web) | Web dashboard monitoring dan analitik perkebunan | React 19, TypeScript, Vite |
