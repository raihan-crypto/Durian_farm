# Rule 03 — Security & Data Safety Guardrails

1. Dilarang menaruh credential, secret, isi `.env`, token, atau kunci privat di dalam file dokumentasi, contoh payload, atau konfigurasi repository.
2. Dilarang menjalankan operasi database destruktif (`migrate:fresh`, `db:wipe`, `migrate:rollback`, `DROP`, `TRUNCATE`) tanpa persetujuan eksplisit pengguna.
3. Setiap perubahan pada autentikasi, RBAC, multi-tenancy (`organization_id`), territorial scoping, sinkronisasi offline, atau endpoint publik QR wajib melalui Security Review.
4. Dilarang melakukan `git commit`, `git push`, atau perubahan riwayat Git pada repository mana pun kecuali diminta secara eksplisit oleh pengguna.
