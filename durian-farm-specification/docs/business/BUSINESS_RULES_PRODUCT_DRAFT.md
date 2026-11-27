# Business Rules — Durian Farm Product Draft

- **Status**: `DRAFT` (usulan dari inventaris fitur terbaru; tidak menggantikan aturan terverifikasi)
- **Versi**: 1.1
- **Tanggal**: 2026-11-26
- **PRD terkait**: [`PRD_SISTEM_DURIAN_FARM.md`](./PRD_SISTEM_DURIAN_FARM.md)
- **Aturan runtime terverifikasi saat ini**: [`BUSINESS_RULES.md`](./BUSINESS_RULES.md)

> Gunakan dokumen ini untuk meninjau perubahan aturan bisnis yang diperlukan bagi blueprint produk. Jika berbeda dengan `BUSINESS_RULES.md`, implementasi harus mengikuti aturan terverifikasi sampai keputusan dan sinkronisasi perubahan disetujui.

## 1. Aktor dan akses

- `super_admin`: akses administrasi lintas organisasi sesuai kebijakan, termasuk role/organisasi, audit, Trash Bin, pemulihan, dan purge.
- `admin`: operasional organisasi/wilayah sesuai izin, termasuk pengguna, master wilayah, persetujuan blok, pohon, aktivitas, panen, dan laporan.
- `petani`: mengelola kebun dengan kepemilikan aktif, pohon, pengukuran, aktivitas, panen, dan laporan sesuai permission.
- `tenaga_kerja`: mencatat pengukuran, aktivitas, dan panen pada kebun/blok yang ditugaskan; menggunakan mobile offline-first.
- `pemerintah_desa`: melihat ringkasan desanya serta meminta penambahan/penghapusan blok.
- Akun dinonaktifkan atau dihapus tidak dapat menggunakan API; tokennya dicabut.
- Server memeriksa role, permission, organisasi, ownership, dan penugasan pada setiap operasi.

## 2. Wilayah, kepemilikan, dan kode

- Hierarki: Desa → Blok → Kebun → Pohon. Kebun dimiliki individu atau kelompok sesuai kategori kepemilikan yang didukung.
- Total persentase kepemilikan aktif pada satu kebun maksimal 100% bila persentase kepemilikan digunakan.
- Penugasan pekerja berlaku pada kebun atau blok; penugasan blok mengikuti cakupan kebun di dalam blok.
- Nama/kode duplikat ditolak sesuai lingkup parent, termasuk jika record sejenis berada di Trash Bin.
- Kode wilayah/kebun/pohon dibuat otomatis. Perubahan parent code atau varietas memperbarui identitas turunan yang terdampak dan diaudit.
- Owner hanya melihat kebun dengan hubungan kepemilikan aktif; owner bersama dapat mengakses bila tercatat aktif dan memiliki izin.

## 3. Pengajuan blok — perbedaan menunggu keputusan

Usulan alur: pemerintah desa membuat blok dalam status **Menunggu persetujuan**; admin/super admin menyetujui atau menolak. Persetujuan penambahan mengaktifkan blok; persetujuan penghapusan melakukan soft delete; penolakan penghapusan mengembalikan blok ke status aktif.

> **Konflik:** inventaris terbaru meminta penolakan pengajuan penambahan blok menghapus record secara permanen. Aturan runtime terverifikasi saat ini melakukan soft delete pada pengajuan penambahan yang ditolak. Keputusan ini belum dianggap final; audit trail tetap harus tersedia untuk keputusan persetujuan/penolakan.

## 4. Pohon, aktivitas, dan panen

- Pohon mempunyai NIK/kode sistem dan QR token. Status mengikuti daftar yang berlaku di domain; ringkasan nonaktif tidak menghapus label status rinci.
- Pengukuran dan aktivitas bersifat histori. Catatan baru menambah histori, bukan menimpa rekaman lama.
- Pemupukan/penyemprotan menyimpan metode, produk, dosis, tanggal, dan catatan sesuai aturan jenisnya.
- Pembungaan dapat memuat jumlah bunga/status; perkembangan buah dapat memuat tahap/jumlah sesuai field yang didukung.
- Foto divalidasi tipe dan ukuran, diproses aman, serta memiliki lifecycle penyimpanan terpisah bila proses upload asynchronous.
- Musim panen berisi sesi; catatan panen terhubung ke pohon dan sesi yang sama. Pohon tidak dicatat dua kali pada sesi yang sama.
- Total jumlah buah/berat divalidasi terhadap detail grade bila detail grade digunakan.

## 5. QR dan privasi publik

- Token QR unik dan acak; dapat diaktifkan, dinonaktifkan, atau diregenerasi.
- Gambar QR dapat ditampilkan/diunduh. Operasi massal menghasilkan status per item.
- Halaman publik menggunakan whitelist; tidak mengungkapkan informasi pribadi owner, nomor telepon/akun, token internal, atau koordinat GPS presisi.
- Regenerasi token membuat QR sebelumnya tidak menjadi token aktif; dampak ini harus dijelaskan sebelum tindakan.

## 6. Dashboard, sinkronisasi, cuaca, dan IoT

- Dashboard menampilkan agregat jumlah wilayah, kebun, pohon, petani/tenaga kerja, tren berat panen, panen terbaru, dan status sinkronisasi mobile untuk admin sesuai scope.
- Mobile mengambil snapshot sesuai penugasan, menyimpan operasi offline, mengirim batch dengan hasil per item, menarik perubahan/tombstone, dan mempertahankan idempotency.
- Admin berizin dapat meninjau log sync.
- Cuaca per kebun berkoordinat diambil terjadwal, di-cache, dan memiliki timestamp pembaruan.
- IoT menerima telemetry hanya dari perangkat yang terautentikasi/aktif dan tunduk rate limit. Tidak ada kontrol perangkat fisik dalam scope awal.

## 7. Audit, Trash Bin, dan jadwal

- Audit mencatat create/update/delete/restore/purge dan proses retensi dengan nilai sensitif disamarkan.
- Trash Bin hanya dapat diakses super admin sesuai usulan; pemulihan tersedia dalam masa retensi.
- Purge memeriksa dependensi, memproses turunan lebih dahulu, melewati item yang belum aman, serta membersihkan media setelah database berhasil dipangkas.
- Cuaca disinkronkan setiap jam; soft-delete dan token kedaluwarsa dibersihkan setiap hari; operasi QR/code massal dapat dijalankan manual oleh admin berwenang.
- Setiap job/operasi mencatat ringkasan sukses, dilewati, dan error tanpa menampilkan secret.

## 8. Usulan Kebijakan Soft Delete dan Pemulihan Menyeluruh

- Target produk: aksi hapus yang diizinkan untuk data bisnis dilakukan sebagai **soft delete**. Hanya `super_admin` yang dapat melihat data terhapus dan menjalankan restore.
- Penerapan untuk “semua data” belum dianggap fakta runtime. Inventarisasi entitas, relasi, media, data audit, token/credential, transaksi histori, dan kebutuhan retensi sebelum memperluas implementasi.
- Data yang wajib dipertahankan secara hukum, keamanan, atau integritas histori dapat dikecualikan dari penghapusan manual; penonaktifan/status arsip dapat menjadi perilaku yang tepat.
- Restore harus memeriksa dependency, permission, scope, uniqueness, dan versi record. Restore tidak otomatis mengembalikan parent/child lain tanpa aturan cascade yang disetujui.
- Penghapusan dan pemulihan selalu dicatat di audit. `super_admin` tidak boleh melewati dependency guard atau menghapus jejak audit.
- Jadwal purge/retensi saat ini (default 30 hari) perlu keputusan ulang sebelum fitur restore menyeluruh dijanjikan; record yang telah dipurge permanen tidak dapat dipulihkan melalui UI.

## 9. Katalog Referensi Wilayah Banyumas

- Usulan input: Provinsi → Kabupaten/Kota → Kecamatan → Desa menggunakan katalog referensi terstruktur, bukan enum yang diketik bebas di UI.
- Katalog wajib menyimpan sumber, versi/tanggal efektif, kode parent, dan proses pembaruan. Daftar dan kode administrasi harus diverifikasi dari sumber resmi sebelum dipakai.
- Perubahan batas administrasi tidak boleh diam-diam mengubah histori kebun; pemetaan ulang harus diaudit dan mempertahankan identitas historis.
- Ketersediaan koordinat Desa/Blok dan cara memilih titik peta belum diverifikasi pada skema saat ini. Jangan menjadikan koordinat wajib sampai keputusan produk dan dampak skema/API disetujui.

## 10. Hal yang perlu dikonfirmasi

1. Hasil penolakan pengajuan penambahan blok: permanent delete atau soft delete sesuai runtime saat ini.
2. Detail kepemilikan kelompok dan label `ownership_type` yang akan dipakai dalam UI.
3. Apakah perubahan kode varietas harus langsung meregenerasi semua NIK pohon atau hanya saat pohon diperbarui.
4. Field dan unit dosis untuk tiap tipe kegiatan serta validasi agregat panen per grade.
5. Sumber data tren panen dashboard dan rentang/periode default.
6. Scope akses admin terhadap organisasi: global sistem atau dibatasi organisasi sesuai role.
7. Peran yang dapat menjalankan operasi QR massal/regenerasi kode dan apakah operasi tersedia di UI atau hanya tooling operasional.
8. Entitas mana yang termasuk target soft delete menyeluruh, yang perlu arsip/nonaktif, masa retensi, dan aturan restore dependency.
9. Sumber resmi dan jadwal update katalog administrasi Banyumas.
10. Kebutuhan koordinat per Desa/Blok serta provider peta dan kebijakan privasinya.

## 11. Usulan Struktur Navigasi Web dan Label Kode

> Persyaratan UI terkait usulan ini dirinci pada [`PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md`](./PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md) §10 dan [`WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md`](../design/WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md) §12. Bagian ini hanya mencatat dampak pada aturan bisnis, bukan mengubah aturan runtime terverifikasi.

- Aksi tambah/buat berada pada konteks halaman terkait, bukan pada navbar global. Ini mengubah penempatan UI saja, bukan aturan create/permission.
- Untuk mengurangi duplikasi, navigasi **Petani** dapat menjadi satu entry yang memuat pilihan tampilan Petani dan Tenaga Kerja. Kategori, relasi, role, permission, dan scope akses tetap berbeda; penyatuan navigasi tidak menyatukan akses.
- Varietas mempunyai `code` unik yang boleh ditampilkan bersama nama. Pohon memiliki `tree_code` dan `tree_identity_number`; label **Kode Pohon** di UI perlu dipetakan secara eksplisit ke field yang dipilih dan tidak mengubah nilai/formatnya.
- Pemupukan dan Penyemprotan merupakan tujuan berbeda; Pembungaan dan Perkembangan Buah boleh berada di satu modul bila jenis catatan serta validasinya tetap eksplisit.
- Musim Panen tetap modul tersendiri. Sesi Panen dapat memuat pengelolaan sesi/hasil serta laporan/ekspor dalam satu konteks, tunduk pada permission dan filter yang sama. Ini perubahan struktur UI, bukan perubahan hubungan data panen.
- Penggabungan menu Penggunaan, Organisasi, Pengguna, dan Role & Permission menjadi satu tujuan sidebar tidak menyatukan permission pada masing-masing fungsi.
