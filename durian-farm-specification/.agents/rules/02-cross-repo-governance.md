# Rule 02 — Cross-Repository Governance & Proportionality

1. Bebaskan perubahan `Small` dari dokumen Change Request dan Impact Analysis formal; wajibkan Impact Analysis lintas lapisan untuk perubahan `Medium`, `Large`, dan `Breaking` (`standards/CHANGE_MANAGEMENT.md`).
2. Jangan mengasumsikan seluruh repository tersedia dalam satu workspace: terapkan protokol 4 skenario di `standards/REPOSITORY_MANAGEMENT.md` dan nyatakan status versi sebagai `UNKNOWN` apabila metadata versi repo target belum tersedia.
3. Pertahankan *backward compatibility* `/api/v1` sesuai *Compatibility Window* bagi klien mobile offline yang sudah terpasang.
4. Dilarang mengubah repository yang tidak terdampak atau melakukan refactoring kosmetik di luar ruang lingkup permintaan.
