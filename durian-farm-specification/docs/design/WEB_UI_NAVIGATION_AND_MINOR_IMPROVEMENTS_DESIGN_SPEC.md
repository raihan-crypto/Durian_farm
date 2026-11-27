# Design Spec — Navigasi Web dan Perbaikan UI Minor

- **Status**: `DRAFT`
- **Versi**: 1.0
- **Tanggal**: 2026-11-27
- **PRD**: [`PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS.md`](../business/PRD_WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS.md)
- **Dasar desain**: [`DESIGN_SPEC.md`](./DESIGN_SPEC.md), [`PRODUCT_DESIGN_SPEC.md`](./PRODUCT_DESIGN_SPEC.md), [`WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md`](./WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md)

> Spec ini mengatur perubahan interaksi untuk menu dan halaman yang disebut PRD. Ikuti visual token dan pola komponen produk yang ada. Jangan mengubah permission, kontrak API, atau format kode data.

## 1. Prinsip Pengalaman

1. **Aksi tinggal di konteksnya.** Tambah/Buat selalu berada pada halaman yang sedang menampilkan daftar atau konteks entitas tersebut.
2. **Navigasi konsisten.** Sidebar berpindah antar-modul; aksi halaman menyelesaikan pekerjaan di modul saat ini.
3. **Jangan gandakan pintu masuk.** Jika daftar Tenaga Kerja sudah berada dalam modul Petani, jangan tampilkan dua tujuan navigasi yang identik.
4. **Nama data manusiawi.** Tampilkan Kode Varietas dan Kode Pohon; hindari istilah teknis internal seperti NIK pada UI.
5. **Warna mendukung label.** Status pohon selalu memiliki teks, warna semantik, dan ikon/shape pendamping.
6. **Pertahankan konteks.** Pindah tab/bagian dalam modul tidak menghapus filter, scope, query, atau halaman yang masih valid.

## 2. Pola Tombol Tambah/Buat

- Hilangkan aksi **Tambah**, **Buat**, atau **Daftarkan** dari navbar global/topbar aplikasi.
- Letakkan aksi utama di header konten halaman yang memiliki objek tersebut, dekat judul dan pencarian/filter. Contoh: **Tambah Kebun** pada halaman Kebun, **Tambah Pohon** pada Pohon.
- Pada desktop, aksi dapat berada di kanan judul halaman. Pada mobile, aksi berada di area konten tepat setelah judul/toolbar, lebar penuh bila diperlukan.
- Jika halaman tidak berizin membuat data, jangan render aksi. Jangan membuat tombol disabled tanpa penjelasan.
- Setelah save, berikan konfirmasi dalam konteks halaman yang sama: kembali ke daftar dengan hasil baru terlihat, atau buka detail record yang baru dibuat. Jangan mengarahkan ke modul lain.
- Aksi toolbar global yang bukan create (misalnya tema/profil) mengikuti design system yang ada.

## 3. Sidebar Stabil dan Bug Scroll

- Sidebar harus terikat ke shell layout dan memiliki area scroll sendiri bila item menu lebih tinggi dari viewport. Konten halaman utama memiliki scroll terpisah.
- Perubahan route tidak boleh me-remount seluruh sidebar sehingga scroll kembali ke atas.
- Klik item Sistem & Audit mempertahankan scroll posisi sidebar; item aktif di-scroll ke viewport hanya jika tidak terlihat, menggunakan perilaku instan tanpa smooth animation yang berlebihan.
- State accordion terbuka/tertutup dipertahankan saat pindah route, kecuali perilaku produk yang disepakati membutuhkan grup aktif terbuka.
- Jangan memaksa scroll dokumen/body ke atas sebagai efek samping klik menu. Halaman baru boleh memulai di posisi konten atas; perilaku ini tidak mengubah posisi sidebar.
- Back/Forward, refresh, dan direct link harus tetap menandai item aktif dan grup induk yang tepat.
- Aksesibilitas: tautan route adalah link; group collapse adalah button; fokus tidak hilang ketika state sidebar berubah.

## 4. Petani dan Tenaga Kerja

Rekomendasi layout: satu tujuan sidebar **Petani**, kemudian halaman menampilkan selector/segmented control internal **Petani** dan **Tenaga Kerja**. Kedua kategori memakai pola daftar serupa tetapi memiliki sumber, data, aksi, dan permission yang tetap terpisah.

- Selector tidak mencampur seluruh record menjadi satu daftar ambigu.
- Nama pilihan selalu tertulis; jangan gunakan dua ikon tanpa label.
- Jika user tidak memiliki akses pada salah satu jenis, pilihan itu tidak muncul.
- Saat memilih jenis, judul dan aksi berubah secara kontekstual (mis. **Tambah Petani** / **Tambah Tenaga Kerja**), tanpa membuka modul lain.
- Pertahankan jenis terpilih pada query/route state bila implementasi mendukung. Ini memungkinkan tautan Tenaga Kerja lama dibuka dalam modul yang sama pada tampilan Tenaga Kerja.
- Jika ada tugas yang lebih natural membutuhkan direct route pekerja, sidebar shortcut dapat dipertahankan sebagai alternatif sementara; jangan membuat halaman kedua dengan logika berbeda.

## 5. Varietas Durian

- Tampilkan **Nama Varietas** sebagai informasi utama dan **Kode Varietas** sebagai informasi sekunder yang sejajar/terbaca.
- Daftar desktop: kolom `Kode` dan `Nama Varietas`; daftar mobile: kode di bawah nama, bukan teks kecil berkontras rendah.
- Detail varietas menampilkan kode dekat nama, sehingga kode dapat digunakan saat memilih varietas untuk pohon.
- Pada form tambah/edit, kode mengikuti aturan generator yang berlaku. Jika kode dapat diedit menurut kebijakan backend, jelaskan keunikan dan tampilkan validasi; bila tidak, tampilkan read-only setelah dibuat.
- Jika kode kosong pada data lama, tampilkan **Kode belum tersedia**; jangan membuat kode di sisi UI.

## 6. Pohon Durian dan Status

- Ganti label UI **NIK** dengan **Kode Pohon** untuk field yang telah disetujui sebagai identitas utama.
- Nilai kode tidak diformat ulang atau diganti. Field internal `tree_code` dan `tree_identity_number` jangan dipertukarkan tanpa konfirmasi domain.
- Gunakan status enum aktual yang tersedia pada sistem: `active`, `inactive`, `unproductive`, `sick`, `monitoring`, `dead`, `removed`. Label Bahasa Indonesia mengikuti kamus produk; jangan menghilangkan perbedaan status saat detail.
- Palet status rekomendasi mengikuti token semantik yang telah ada:

| Status | Label UI | Token warna | Bentuk tambahan |
|---|---|---|---|
| `active` | Aktif | `success` | ikon/check atau titik penuh |
| `inactive` | Nonaktif | `textSecondary` dengan `surfaceRaised` | ikon pause/outline |
| `unproductive` | Tidak produktif | `warning` | ikon perhatian |
| `sick` | Sakit | `error` | ikon kondisi/peringatan |
| `monitoring` | Dipantau | `info` | ikon mata/monitor |
| `dead` | Mati | `textSecondary` dengan outline | ikon silang/outline |
| `removed` | Dikeluarkan | `textSecondary` dengan divider | ikon arsip/keluar |

- Warna spesifik harus menggunakan pasangan semantic light/dark dari design system. Tabel ini menetapkan peran warna, bukan nilai HEX baru.
- Badge selalu berisi label teks dan bentuk/ikon yang dapat dibaca screen reader; kontras tetap memenuhi WCAG. Jangan mengandalkan warna saja.
- Di daftar padat, jangan pakai warna latar badge terlalu jenuh. Chip netral dengan teks status berwarna dapat dipakai untuk mengurangi kebisingan visual.

## 7. Produk dan Aktivitas

- **Pemupukan** dan **Penyemprotan** merupakan item sidebar dan tujuan halaman yang terpisah. Halaman Pemupukan tidak memuat tombol/tab untuk membuka Penyemprotan, Pembungaan, atau Perkembangan Buah.
- Halaman Penyemprotan hanya memuat daftar, filter, aksi, dan form penyemprotan.
- **Pembungaan & Perkembangan Buah** tetap satu item sidebar berlabel ringkas. Di dalamnya gunakan dua bagian berlabel jelas untuk record pembungaan dan perkembangan buah, karena keduanya masih satu tujuan/ruang kerja.
- Tombol tambah pada setiap halaman membuat jenis aktivitas halaman tersebut. Tombol itu tidak mengganti route atau modul.
- Jika route lama mencampur semua jenis aktivitas dalam satu layar, filter kategori default ditentukan oleh link sidebar dan tetap terlihat sebagai konteks halaman.

## 8. Panen

### Musim Panen

- Satu halaman dengan daftar/detail musim, pencarian/filter, dan aksi pengelolaan musim sesuai permission.
- Hapus button/shortcut yang navigasi ke Sesi Panen, Hasil Panen, Laporan, atau Ekspor dari halaman Musim Panen.
- Tautan breadcrumb hanya untuk parent hierarki yang nyata; jangan menambahkan cross-link pengganti shortcut yang dihapus.

### Sesi Panen

Satu halaman/modul dengan dua bagian internal yang eksplisit:

1. **Sesi & Hasil Panen** — daftar sesi, ringkasan, dan catatan hasil panen yang terikat pada sesi.
2. **Laporan & Ekspor** — laporan hasil sesuai scope/filter dan kontrol ekspor yang diizinkan.

- Gunakan tab teks atau segmented control di bawah judul **Sesi Panen**; ini bukan global navigation dan tidak mengubah route ke modul lain.
- Kedua bagian berada dalam satu route, dengan pilihan bagian tersimpan dalam query/state yang mendukung Back/Forward jika praktis.
- Filter musim, kebun, tanggal, atau sesi yang berlaku dipertahankan saat berpindah bagian; jangan membuang filter diam-diam.
- Tombol **Buat Sesi** berada pada bagian Sesi & Hasil Panen. Tombol **Ekspor** hanya berada pada bagian Laporan & Ekspor.
- Jangan menambahkan aksi ekspor pada halaman Musim Panen.
- Hasil laporan dan file ekspor menghormati permission dan filter yang sama; tampilkan unit/periode dengan eksplisit.

## 9. Sistem & Audit

- Sidebar menampilkan satu item **Role & Permission** untuk tujuan administrasi akses yang mencakup bagian **Penggunaan**, **Organisasi**, **Pengguna**, serta **Role & Permission**.
- Di halaman Role & Permission, tampilkan navigasi bagian internal yang ringkas dan label persis. Ini merupakan perpindahan panel dalam modul tunggal; tidak membuat route/sidebar kedua untuk tiga item tersebut.
- Tiap bagian tetap diperiksa dengan permission-nya sendiri. Jika satu bagian tidak diizinkan, jangan tampilkan link/tab atau datanya.
- **Audit Log**, **Log Sinkronisasi**, **Pusat QR Code**, dan **Pusat Data Terhapus** tetap menjadi item tersendiri jika memang menu/permission tersebut berlaku. Data Terhapus hanya untuk `super_admin`.
- Saat memilih item sidebar, judul sidebar dan konten utama tidak boleh melompat; jika halaman panjang, posisi scroll sidebar stabil dan konten utama mengikuti pola route normal.

## 10. Navigasi dan Perpindahan Konteks

- Sidebar adalah jalur perpindahan antar-modul dan halaman.
- Tombol **Tambah**, **Edit**, **Simpan**, **Hapus**, **Ekspor**, atau **Lihat detail** menjalankan tugas pada halaman saat ini atau membuka detail entitas anak yang merupakan bagian dari modul yang sama; bukan menjadi shortcut ke modul lain.
- Pengecualian yang diminta: dua bagian internal Sesi Panen dan bagian administrasi Role & Permission. Keduanya tetap satu route/modul, bukan cross-page navigation.
- Tautan breadcrumb mengikuti hierarki nyata dan kembali ke parent, bukan mengarah ke sibling modules.
- Hindari tombol in-page yang hanya berfungsi sebagai menu kedua untuk navigasi global.

## 11. Responsif dan Aksesibilitas

- Desktop: aksi create di header konten, sidebar pada shell stabil, konten tabel mengikuti lebar yang tersedia.
- Mobile: aksi create terlihat di dalam halaman dan mudah dijangkau; tidak ditempatkan pada navbar global. Tabel menjadi daftar/card sesuai pola sistem.
- Badge status dapat dibaca pada light/dark, skala teks besar, dan grayscale.
- Tab internal memakai `tablist/tab/tabpanel` semantics bila berupa tabs; bagian scroll memakai heading/link yang dapat difokuskan bila bukan tabs.
- Tombol dan link dibedakan dari teks biasa; status aktif tidak hanya menggunakan warna.
- Hormati reduced motion dan hindari smooth-scroll otomatis yang mengganggu.

## 12. UX QA Checklist

- [ ] Tidak ada tombol tambah/buat entitas pada navbar global.
- [ ] Sidebar tetap stabil dan mempertahankan posisi scroll saat membuka item Sistem & Audit.
- [ ] Petani dan Tenaga Kerja dibedakan jelas di halaman Petani tanpa duplikasi route/logika akses.
- [ ] Kode varietas serta Kode Pohon terlihat dengan label domain yang benar.
- [ ] Semua status pohon memiliki label, token warna semantic, dan indikator nonwarna.
- [ ] Pemupukan dan Penyemprotan terpisah; Pembungaan & Perkembangan Buah satu modul ringkas.
- [ ] Musim Panen tidak menautkan pengguna ke modul Sesi/Laporan/Ekspor melalui shortcut.
- [ ] Sesi Panen memuat bagian Sesi & Hasil Panen serta Laporan & Ekspor.
- [ ] Role & Permission adalah satu item sidebar; bagian internal tetap mengikuti permission masing-masing.
- [ ] Tidak ada aksi in-page yang diam-diam berpindah ke modul lain.
- [ ] Direct link, refresh, keyboard, dan Back/Forward menampilkan state route/section yang benar.
