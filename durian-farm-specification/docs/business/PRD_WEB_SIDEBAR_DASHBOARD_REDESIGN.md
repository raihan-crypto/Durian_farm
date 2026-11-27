# PRD Redesign Web — Sidebar dan Dashboard Durian Farm

- **Status**: `DRAFT` — kebutuhan awal dari pemilik produk; perlu konfirmasi sebelum implementasi.
- **Versi**: 0.1
- **Tanggal**: 2026-11-27
- **Cakupan**: informasi arsitektur sidebar web dan dashboard terautentikasi.
- **PRD induk**: [`PRD_SISTEM_DURIAN_FARM.md`](./PRD_SISTEM_DURIAN_FARM.md)
- **PRD domain terkait**: [`PRD_KEBUN_DAN_WILAYAH.md`](./PRD_KEBUN_DAN_WILAYAH.md)
- **Design Spec**: [`WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md`](../design/WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md)

> Dokumen ini mengubah cara navigasi dan penyajian ringkasan web. Dokumen ini tidak mengubah role, permission, API, data, atau aturan bisnis yang sudah ada. Setiap menu dan angka tetap harus mengikuti otorisasi serta scope server.

> **Revisi navigasi dan UI minor:** Ketentuan tambahan dan pengganti untuk aksi tambah, sidebar, Petani/Tenaga Kerja, aktivitas, Panen, Role & Permission, serta label kode ditetapkan pada §10 dokumen ini. Bagian tersebut menyatukan revisi terbaru dan menjadi acuan setelah disetujui.

## 1. Latar Belakang

Sidebar web saat ini menggabungkan beberapa modul di dalam halaman atau grup menu yang belum sesuai dengan cara pengguna mengelompokkan pekerjaannya. Pemilik produk meminta kategori menu tampil sebagai separator yang dapat dibuka/tutup, bukan sebagai tautan ke halaman. Dashboard juga perlu menempatkan cuaca di bagian paling atas serta ringkasan operasional utama dan status sinkronisasi mobile dalam hierarki yang mudah dibaca.

## 2. Tujuan

1. Membuat tujuan navigasi dan kelompok modul mudah dibedakan.
2. Memudahkan pengguna membuka/menyembunyikan grup menu tanpa mengira judul grup adalah halaman.
3. Membuat data dashboard dapat dipindai dan dipahami berdasarkan role/scope.
4. Menampilkan keadaan cuaca serta sinkronisasi dengan jujur, termasuk saat API/data tidak tersedia.
5. Mengurangi klik berulang dan menu duplikat dengan mempertahankan halaman/modul yang sudah tersedia bila dapat digunakan ulang.

## 3. Bukan Tujuan

- Mengubah atau memperluas akses berdasarkan role.
- Mengubah sumber data, endpoint, perhitungan metrik, struktur database, permission, atau kontrak API.
- Menambah halaman bisnis yang belum disetujui.
- Menampilkan data semua kebun kepada pengguna yang hanya berhak melihat sebagian scope.
- Mengganti design system atau identitas visual Durian Farm.

## 4. Pengguna dan Batas Akses

| Role/aktor | Informasi yang ditampilkan |
|---|---|
| `super_admin` | Ringkasan dalam cakupan lintas organisasi yang memang diizinkan; seluruh menu administrasi yang tersedia untuk role ini. |
| `admin` | Ringkasan operasional organisasi/wilayah sesuai permission. Menu sensitif hanya terlihat jika permission terpenuhi. |
| `petani` / pemilik kebun | Kebun yang memiliki hubungan kepemilikan aktif; jumlah pohon dan hasil panen hanya dari kebun yang dapat diakses. |
| `tenaga_kerja` | Wilayah/kebun yang ditugaskan dan data operasional yang diizinkan; menu pemilik dan pekerja tetap terpisah bila ditampilkan. |
| `pemerintah_desa` | Data desa dan blok sesuai desa/scope akun serta tindakan pengajuan yang diizinkan. |

UI mengatur affordance sesuai permission yang tersedia, tetapi backend tetap sumber otorisasi. Sidebar tidak boleh membuat tautan tampak tersedia jika role tidak memiliki izin.

## 5. Kebutuhan Fungsional — Sidebar

### 5.1 Struktur informasi yang diminta

**Dashboard** menjadi tautan langsung di bagian atas sidebar. Label dashboard adalah item navigasi, bukan judul grup.

| Grup sidebar | Item navigasi |
|---|---|
| **Wilayah & Kepemilikan** | Desa; Blok; Kebun; Petani (halaman memuat pilihan Petani dan Tenaga Kerja) |
| **Pohon & Varietas** | Varietas Durian; Pohon Durian; Pengukuran Pohon |
| **Produk & Aktivitas** | Produk Pertanian (Pupuk); Pemupukan; Penyemprotan; Pembungaan & Perkembangan Buah |
| **Panen** | Musim Panen; Sesi Panen (memuat bagian Data Hasil Panen) |
| **Sistem & Audit** | Role & Permission (bagian Penggunaan, Organisasi, Pengguna, dan Role & Permission); Pusat QR Code; Audit Log; Log Sinkronisasi; Pusat Data Terhapus |

Petani dan Tenaga Kerja tetap merupakan kategori aktor/role yang berbeda. Untuk menghindari item sidebar duplikat, gunakan satu item **Petani** yang membuka halaman bersama dengan pilihan jenis **Petani** atau **Tenaga Kerja**; data, filter, form, role, permission, relasi, dan scope tetap terpisah.

**Pusat Data Terhapus** hanya boleh terlihat dan diakses oleh `super_admin`, sesuai aturan sistem yang berlaku. Pemindahan **Pusat QR Code** ke grup Sistem & Audit hanya mengubah penempatan menu; tidak memperluas permission QR. Tampilkan menu QR hanya kepada pengguna dengan permission terkait.

### 5.2 Perilaku grup

- Nama grup adalah kontrol expand/collapse, bukan navigasi ke halaman.
- Setiap grup memiliki tombol/semantik accordion yang dapat digunakan mouse, keyboard, dan pembaca layar.
- Status terbuka/tertutup terlihat melalui ikon dan `aria-expanded`; klik judul grup hanya mengubah keadaan grup.
- Item anak memiliki state aktif yang jelas dan satu-satunya yang mengubah route.
- Saat halaman anak aktif dibuka, grup induk terbuka agar lokasi halaman mudah ditemukan. Jika pengguna menutup grup aktif, penanda halaman aktif tetap terlihat pada grup.
- Tidak boleh ada item yang sama berulang dengan label berbeda untuk menuju tujuan identik, kecuali filter/jenisnya memang berbeda dan dijelaskan.
- Grup tanpa item yang boleh dilihat oleh role saat ini disembunyikan.
- Sidebar desktop dapat diciutkan sebagai pola yang berbeda dari expand/collapse grup. Pada mobile, sidebar berubah menjadi drawer; pilihannya menutup drawer setelah navigasi berhasil.

### 5.3 Hubungan item menu dengan halaman yang sudah ada

Menu dapat membuka halaman tersendiri atau halaman bersama dengan tab/filter yang sesuai. Rute akhir ditentukan saat implementasi setelah pemetaan route dan permission ditinjau.

- `Petani` dan `Tenaga Kerja` memakai satu halaman dengan pilihan jenis yang terpisah; pilihan tetap mengikuti permission.
- `Pemupukan` dan `Penyemprotan` adalah tujuan/sidebar tersendiri. **Pembungaan & Perkembangan Buah** menjadi satu tujuan ringkas dengan bagian internal untuk kedua jenis aktivitas.
- `Musim Panen` adalah halaman mandiri. `Sesi Panen` memuat bagian **Sesi & Hasil Panen** dan **Laporan & Ekspor** dalam satu modul; hasil panen tetap terikat pada sesi. Musim Panen tidak menyediakan shortcut ke halaman/ bagian lain.
- Pusat QR dipindahkan ke dalam Sistem & Audit pada navigasi; bukan berarti fungsi QR atau endpoint dipindahkan.

Semua aksi **Tambah/Buat** diletakkan pada konten halaman yang mengelola entitas, tidak di navbar/topbar global. Navigasi lintas modul dilakukan melalui sidebar. Tab/pilihan yang diminta di dalam halaman Petani, Sesi Panen, dan Role & Permission merupakan bagian dari modul yang sama, bukan tujuan navigasi baru.

## 6. Kebutuhan Fungsional — Dashboard

### 6.1 Susunan konten

Urutan informasi dashboard:

1. **Panel cuaca** dari layanan/API cuaca eksternal yang sudah dikonfigurasi. Panel berada paling atas dan membentang penuh lebar area konten.
2. **Ringkasan wilayah perkebunan** dalam cakupan akun, termasuk jumlah/tautan ke Desa, Blok, dan Kebun yang dapat dilihat.
3. **Total pohon durian** dalam scope akun.
4. **Petani dan tenaga kerja**, ditampilkan sebagai dua jumlah berbeda jika data dan permission tersedia.
5. **Total hasil panen**, selalu dilengkapi satuan dan periode yang digunakan. Bentuk nilai (misalnya berat dan jumlah buah) mengikuti data yang benar-benar tersedia dari API.
6. **Status sinkronisasi mobile**, termasuk ringkasan status dan tautan ke log/antrean bagi pengguna berizin.

Urutan metrik 2–6 dapat ditata dalam strip/grid yang responsif. Grup informasi harus mempertahankan urutan kepentingan ini, bukan diubah menjadi dekorasi atau duplikasi kartu.

### 6.2 Panel cuaca

- Tampilkan data dari provider eksternal yang dikonfigurasi; jangan membuat prakiraan atau kondisi cuaca lokal sendiri.
- Tampilkan lokasi yang menjadi dasar cuaca dan waktu data diperbarui jika API menyediakan informasi tersebut.
- Hanya tampilkan field yang tersedia dari layanan. Nilai dan unit harus mengikuti respons API.
- Saat memuat, gunakan indikator sederhana dan label **Memuat cuaca**.
- Saat gagal/tidak tersedia, panel tetap menjelaskan bahwa data cuaca gagal dimuat dan memberi aksi **Coba lagi** jika dapat dilakukan.
- Kegagalan API cuaca tidak boleh membuat dashboard utama gagal dimuat.
- Jika akun memiliki beberapa kebun/lokasi, hubungan lokasi dashboard dengan pemilihan cuaca perlu ditentukan oleh perilaku produk/API yang tersedia; jangan memilih lokasi secara diam-diam.

### 6.3 Metrik dan scope

- Semua agregat harus berada dalam organisasi, wilayah, kebun, dan permission yang berlaku untuk pengguna.
- **Wilayah perkebunan** merangkum desa, blok, dan kebun yang dapat dilihat; tautan detail mengikuti menu dan izin.
- Jumlah petani dan tenaga kerja ditampilkan terpisah. Jangan menyatukannya menjadi satu angka “Pelaku”.
- Hasil panen tidak ditampilkan tanpa unit serta periode sumber. Periode awal/default harus mengikuti API atau keputusan pemilik produk.
- Jika API tidak memiliki data suatu metrik, UI menampilkan **Belum tersedia**, bukan `0`. Nilai nol hanya digunakan ketika API mengonfirmasi memang tidak ada data.
- Setiap metrik yang dapat ditindaklanjuti membuka halaman terkait dalam scope yang sama.

### 6.4 Sinkronisasi mobile

- Status sync ditampilkan sebagai keadaan teks, bukan hanya badge warna.
- Tampilkan informasi ringkas yang memang tersedia: normal/menunggu tinjauan, transaksi gagal, konflik, atau waktu sinkron terakhir.
- Tautan log sinkronisasi mengikuti permission; jangan mengungkapkan detail transaksi kepada role yang tidak berhak.
- Bila API status sync tidak tersedia, jelaskan kegagalan panel tersebut tanpa menggagalkan ringkasan wilayah dan panen.

## 7. Kebutuhan Nonfungsional

- Sidebar dapat digunakan dengan keyboard, screen reader, mouse, dan sentuhan pada lebar desktop/tablet.
- Label grup dan item harus dapat dibedakan secara visual dan semantik.
- Layout dashboard dapat dibaca pada desktop, tablet, dan layar kecil tanpa scroll horizontal.
- Kontras, tipografi, dark mode, fokus keyboard, dan target sentuh mengikuti [`WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md`](../design/WEB_SIDEBAR_DASHBOARD_DESIGN_SPEC.md) serta design system produk.
- Perubahan label/menu tidak boleh memutus direct link ke halaman yang sudah tersedia tanpa keputusan migrasi route.

## 8. Kriteria Penerimaan

- [ ] Dashboard adalah tautan langsung; seluruh judul grup hanya bertindak sebagai separator accordion dan tidak membuka halaman.
- [ ] Lima grup menu berisi item sesuai struktur pada §5.1 dan item Pusat QR berada di Sistem & Audit.
- [ ] Sidebar hanya memiliki item Petani; halaman Petani membedakan tampilan Petani dan Tenaga Kerja tanpa menyatukan data atau permission.
- [ ] Pusat Data Terhapus hanya terlihat dan dapat diakses oleh `super_admin`.
- [ ] Menu dan metrik tidak memperluas data di luar permission/scope pengguna.
- [ ] Panel cuaca berada paling atas, memakai API cuaca eksternal yang dikonfigurasi, menunjukkan loading/error/unavailable, dan tidak mengarang nilai.
- [ ] Dashboard menampilkan ringkasan wilayah, total pohon, jumlah petani dan tenaga kerja yang terpisah, hasil panen dengan unit/periode, serta status sync mobile.
- [ ] Data gagal/unknown tidak ditampilkan seolah nol; setiap metrik membedakan loading, kosong, gagal, dan tersedia.
- [ ] Navigasi dan dashboard tetap terbaca pada light mode, dark mode, zoom, keyboard, dan layar sempit.

## 9. Keputusan dan Ketergantungan yang Masih Terbuka

1. Detail dashboard diambil dari ringkasan PRD induk dan arahan terbaru. Panel/angka tambahan di luar daftar §6 belum ditetapkan.
2. Provider, field cuaca, cakupan lokasi, serta waktu update mengikuti integrasi API yang tersedia; nama provider dan format respons belum disebut pada permintaan ini.
3. Periode default “Total Hasil Panen” perlu dikonfirmasi atau diambil dari kontrak API yang sudah digunakan.
4. **Data Hasil Panen** sudah dikonfirmasi menjadi bagian halaman Sesi Panen dan bukan menu/halaman terpisah.
5. Belum diputuskan apakah item aktivitas membuka page baru atau halaman yang sama dengan tab/filter terpilih. Hindari membuat modul atau API duplikat.
6. Redesign hanya mendokumentasikan pengaturan menu dan dashboard. Implementasi kode baru dilakukan setelah PRD dan Design Spec disetujui.

## 10. Revisi Navigasi Web dan UI Minor

Bagian ini menyatukan kebutuhan revisi navigasi dan UI minor. Apabila berbeda dengan uraian lama pada §5–§9, persyaratan pada §10 menjadi target terbaru setelah disetujui.

### 10.1 Aksi tambah dan navigasi

- Semua aksi **Tambah/Buat** berada di area konten halaman yang mengelola entitas terkait, dekat judul/pencarian. Tidak ada aksi create di navbar/topbar global.
- Permission tetap menentukan visibilitas aksi. Setelah save, pengguna tetap dalam modul yang sama dan mendapat konfirmasi yang jelas.
- Sidebar menjadi jalur navigasi lintas modul. Tombol dalam halaman menyelesaikan aksi atau berpindah bagian di modul yang sama; tidak menjadi shortcut ke modul lain.
- Sidebar harus stabil dan mempertahankan posisi scroll ketika route berubah, termasuk saat membuka item Sistem & Audit. Direct link, refresh, Back/Forward, dan pilihan aktif tetap konsisten.

### 10.2 Keputusan menu yang disederhanakan

| Area | Perilaku target |
|---|---|
| Petani/Tenaga Kerja | Satu item sidebar **Petani**; halaman berisi pilihan Petani dan Tenaga Kerja. Kategori, data, role, permission, dan scope tetap terpisah. |
| Pemupukan/Penyemprotan | Dua tujuan sidebar/halaman tersendiri; tiap halaman hanya memuat aktivitas yang sesuai. |
| Pembungaan/Perkembangan Buah | Satu tujuan sidebar ringkas; bagian internal membedakan dua jenis catatan. |
| Panen | **Musim Panen** tetap halaman sendiri tanpa shortcut ke sesi/laporan/ekspor. **Sesi Panen** memiliki bagian **Sesi & Hasil Panen** dan **Laporan & Ekspor** dalam satu modul, dengan scope/filter tetap konsisten. |
| Sistem & Audit | Satu item **Role & Permission** menjadi entry untuk bagian Penggunaan, Organisasi, Pengguna, dan Role & Permission. Audit Log, Log Sinkronisasi, Pusat QR, dan Data Terhapus tetap terpisah sesuai permission. |

### 10.3 Kode varietas dan pohon

- Tampilkan `durian_varieties.code` bersama nama varietas pada daftar/detail bila tersedia; data lama tanpa kode diberi label jujur.
- Ganti label UI **NIK** menjadi **Kode Pohon** tanpa mengganti nilai atau format data.
- Sumber untuk Kode Pohon harus dikonfirmasi antara `tree_code` dan `tree_identity_number`; keduanya tidak boleh dipertukarkan tanpa keputusan domain.
- Status pohon ditampilkan dengan warna token semantik, label teks, dan indikator nonwarna. Status domain yang berbeda tidak boleh disatukan menjadi satu label.

### 10.4 Kebutuhan fungsional tambahan

| ID | Kebutuhan |
|---|---|
| `FR-NAV-01` | Aksi tambah/buat berada dalam halaman entitas, bukan navbar global. |
| `FR-NAV-02` | Sidebar stabil dan mempertahankan scroll ketika route/menu berubah. |
| `FR-NAV-03` | Petani dan Tenaga Kerja tampil sebagai pilihan pada satu halaman tanpa menyatukan data/izin. |
| `FR-NAV-04` | Kode varietas tampil bersama nama; label pohon memakai **Kode Pohon** dengan field sumber yang telah dikonfirmasi. |
| `FR-NAV-05` | Status pohon memiliki warna semantik dan label/indikator nonwarna pada light/dark mode. |
| `FR-NAV-06` | Pemupukan dan Penyemprotan adalah tujuan terpisah; Pembungaan & Perkembangan Buah merupakan satu tujuan dengan bagian internal. |
| `FR-NAV-07` | Musim Panen tidak menavigasikan ke sesi/laporan/ekspor. Sesi Panen memuat bagian Sesi & Hasil Panen serta Laporan & Ekspor. |
| `FR-NAV-08` | Role & Permission menjadi satu item sidebar untuk Penggunaan, Organisasi, Pengguna, dan Role & Permission; tiap bagian tetap memeriksa permission masing-masing. |

### 10.5 Kriteria penerimaan tambahan

- [ ] Tidak ada tombol Tambah/Buat di navbar global.
- [ ] Memilih menu Sistem & Audit tidak mereset posisi sidebar ke atas.
- [ ] Tenaga Kerja tidak menjadi item sidebar duplikat, tetapi tetap dapat diakses melalui pilihan pada halaman Petani sesuai izin.
- [ ] Daftar varietas memperlihatkan kode; daftar/detail pohon tidak menampilkan label NIK.
- [ ] Perbedaan status pohon dapat dikenali tanpa bergantung pada warna saja.
- [ ] Musim Panen terpisah dari Sesi Panen; bagian laporan/ekspor hanya berada di Sesi Panen.
- [ ] Navigasi lintas modul hanya melalui sidebar; bagian internal tidak membuat halaman/route modul tambahan.
- [ ] Role & Permission menjadi satu entry sidebar dan tidak memperluas hak akses Penggunaan, Organisasi, atau Pengguna.

### 10.6 Ketergantungan

1. Pastikan route/URL dapat mempertahankan pilihan jenis pada halaman Petani dan bagian internal Panen.
2. Konfirmasi field yang menjadi **Kode Pohon**: `tree_code` atau `tree_identity_number`.
3. Pastikan permission untuk bagian Penggunaan, Organisasi, Pengguna, Role & Permission tetap diperiksa secara independen.
4. Direct link lama menuju Tenaga Kerja, Laporan Panen, atau tab admin perlu diarahkan tanpa memutus bookmark yang masih digunakan.
