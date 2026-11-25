# Rule 01 — Single Source of Truth & Anti-Fabrication

1. Repository `durian-farm-specification` adalah pusat spesifikasi resmi untuk seluruh ekosistem Durian Farm.
2. Dilarang menulis detail kolom database, relasi, endpoint, atau business rules sebagai fakta terverifikasi kecuali sudah diperiksa langsung dari source code / schema aktual di repository implementasi.
3. Setiap dokumen spesifikasi yang belum diaudit terhadap kode aktual wajib mencantumkan status `PENDING_AUDIT`.
4. Ketika perubahan kode memengaruhi schema database, kontrak API, aturan bisnis, atau kebijakan keamanan, dokumen spesifikasi terkait wajib diperbarui pada siklus perubahan yang sama.
