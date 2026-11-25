# Standard: Git & Commit Conventions

## 1. Format Pesan Commit (Conventional Commits)

```text
<type>(<scope>): <ringkasan singkat imperatif>
```

**Tipe yang didukung**:
- `feat`: Penambahan fitur baru atau spesifikasi fitur baru.
- `fix`: Perbaikan bug atau perbaikan spesifikasi yang keliru.
- `security`: Perbaikan kerentanan atau hardening keamanan.
- `docs`: Pembaruan dokumentasi, standar, ADR, atau template.
- `refactor`: Perubahan struktur kode/dokumen tanpa mengubah perilaku eksternal.
- `test`: Penambahan atau perbaikan automated tests.
- `chore`: Pemeliharaan build, `.gitignore`, atau tooling.

**Contoh**:
- `docs(spec): initialize durian-farm-specification enterprise framework`
- `feat(harvest): add net weight and fruit grade specification`
- `security(sync): validate malformed delta sync cursor with HTTP 422`

## 2. Branching & Hygiene

1. Jangan pernah melakukan commit langsung ke branch produksi jika repositori menerapkan proteksi PR/review.
2. Pastikan `.gitignore` selalu mengecualikan `.env`, build artifacts (`vendor/`, `node_modules/`, `mobile/build/`, `mobile/android/build/`, `.kotlin/`), dan file sementara IDE.
3. Selalu jalankan `git diff --check` dan `git status --short` sebelum commit.
4. Untuk perubahan lintas repository, cantumkan referensi silang (ID Change Request atau hash commit terkait) pada body commit atau Cross-Repo Change Report.
5. AI Agent dilarang menjalankan `git commit`, `git push`, `git reset`, atau `git clean` tanpa instruksi eksplisit dari pengguna.
