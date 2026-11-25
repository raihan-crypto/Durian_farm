# Standard: Documentation Management (Documentation as Code)

## 1. Prinsip Utama

1. **Documentation as Code**: Seluruh spesifikasi ditulis dalam Markdown bersih, dikelola dengan Git, menggunakan diagram Mermaid standar yang didukung (`flowchart`, `sequenceDiagram`, `erDiagram`, `stateDiagram-v2`, `classDiagram`).
2. **Status Kebenaran Eksplisit**: Setiap dokumen spesifikasi domain wajib mencantumkan header status:
   - `VERIFIED`: Sudah diaudit dan sesuai dengan kode/schema aktual pada commit tertentu.
   - `PENDING_AUDIT`: Placeholder/struktur awal yang belum diaudit terhadap kode aktual.
   - `DRAFT`: Usulan perubahan baru yang belum diimplementasikan.
   - `DEPRECATED`: Sudah tidak berlaku dan digantikan dokumen lain.
3. **Anti-Fabrikasi**: Dilarang keras mengarang nama tabel, tipe kolom, aturan bisnis, atau respons API yang tidak diverifikasi dari kode sumber.
4. **Anti-Duplikasi**: Hindari menyalin blok kode panjang ke dalam spesifikasi; referensikan kontrak, aturan, dan lokasi file.

## 2. Siklus Pembaruan Dokumentasi

- Perubahan `Small`: tidak perlu update dokumentasi kecuali mengubah kontrak atau aturan bisnis.
- Perubahan `Medium` / `Large` / `Breaking`: dokumen terdampak di `docs/` wajib diperbarui sebelum tugas dinyatakan selesai.
- Keputusan arsitektur signifikan (teknologi baru, pola data baru, pemisahan repo, strategi konflik sinkronisasi) wajib dicatat sebagai ADR di `docs/adr/`.
