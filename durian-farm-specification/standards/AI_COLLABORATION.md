# Standard: AI Collaboration & Google Antigravity Compatibility

## 1. Prinsip Kolaborasi Manusia–AI

1. **Bahasa Sehari-hari ke Eksekusi Terstruktur**: Pengguna cukup menyampaikan kebutuhan bisnis dalam bahasa sehari-hari; AI bertanggung jawab menerjemahkannya ke klasifikasi perubahan, analisis dampak, rencana implementasi, kode, dan sinkronisasi spesifikasi.
2. **Transparansi & Kejujuran Teknis**: AI wajib membedakan secara tegas antara fakta yang telah diverifikasi dari kode/database aktual dan asumsi atau item berstatus `PENDING_AUDIT`.
3. **Human-in-the-Loop untuk Risiko Tinggi**: AI tidak boleh mengeksekusi perubahan skema database berisiko, breaking API, perubahan kebijakan RBAC/multi-tenant, atau operasi Git destruktif tanpa persetujuan eksplisit pengguna.
4. **Efisiensi Konteks**: Gunakan *progressive disclosure* (Skills dan dokumen modular) agar konteks AI tidak penuh oleh dokumentasi yang tidak relevan dengan tugas saat ini.

## 2. Matriks Kompatibilitas Google Antigravity

| Komponen / Path | Status di Google Antigravity | Perilaku / Catatan Teknis |
|---|---|---|
| `AGENTS.md` / `GEMINI.md` | **Pasti Didukung (Native)** | Otomatis ditemukan hierarkis dari CWD ke root Git. Always-on, tanpa frontmatter. Batas 24 KB per file; budget agregat rule 20.000 token. |
| `.agents/rules/*.md` | **Pasti Didukung (Native)** | Ditemukan otomatis di workspace `.agents/` dan dideduplikasi per path file. |
| `.agents/skills/<name>/SKILL.md` | **Pasti Didukung (Native)** | Progressive disclosure: hanya `name` dan `description` di YAML frontmatter yang dimuat di awal; isi lengkap dimuat saat diaktifkan. |
| `.agents/skills.json`, `.agents/plugins.json`, `hooks.json`, `mcp_config.json` | **Didukung dengan Konfigurasi Tambahan** | Memerlukan definisi skema JSON eksplisit dan/atau server MCP/script eksternal yang aktif di mesin pengguna. Belum dikonfigurasi pada Foundation Phase. |
| `.agents/workflows/*.md` | **Konvensi Dokumentasi Internal Proyek** | Format legacy di Antigravity (Antigravity modern memigrasi workflow ke Skills). Di repo ini dipertahankan murni sebagai runbook bacaan manusia/AI, bukan auto-trigger. |
| Multi-Repo Sibling Discovery | **Memerlukan Konfigurasi Workspace** | Antigravity hanya mendeteksi `.agents/` dan `AGENTS.md` dari workspace yang dibuka hingga root Git-nya. Untuk lintas repo, pengguna membuka multi-root workspace atau merujuk path sibling secara eksplisit. |
