# PRD — Pembaruan Navigasi Web dan Perbaikan UI Minor

- **ID**: `FEAT-WEB-NAV-UI-03`
- **Status**: `DRAFT` — usulan mengikuti masukan pemilik produk
- **Versi**: 1.0
- **Tanggal**: 2026-11-27
- **PRD induk**: [`PRD_SISTEM_DURIAN_FARM.md`](./PRD_SISTEM_DURIAN_FARM.md)
- **PRD navigasi sebelumnya**: [`PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md`](./PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md)
- **Design Spec**: [`WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS_DESIGN_SPEC.md`](../design/WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS_DESIGN_SPEC.md)
- **Aturan bisnis/runtime**: [`BUSINESS_RULES.md`](./BUSINESS_RULES.md), [`BUSINESS_RULES_PRODUCT_DRAFT.md`](./BUSINESS_RULES_PRODUCT_DRAFT.md)

> Dokumen ini merupakan revisi usulan atas navigasi sidebar dan pola aksi halaman. Bagian yang berbeda dari PRD sidebar sebelumnya—terutama duplikasi menu Tenaga Kerja dan susunan Panen—mengikuti dokumen ini setelah disetujui. Dokumen ini tidak mengubah role, permission, API, maupun aturan domain tanpa proses review terpisah.

## 1. Latar Belakang

Beberapa aksi tambah tampil terlalu dekat dengan navigasi global sehingga sulit diketahui konteks datanya. Sidebar juga belum terasa stabil ketika pengguna memilih menu Sistem & Audit. Sejumlah menu berulang dengan konten yang sama atau membuat halaman aktivitas dan panen lebih sulit dipahami.

Perubahan ini merapikan lokasi aksi tambah, kestabilan sidebar, label kode varietas/pohon, pemisahan menu aktivitas, serta susunan Panen dan administrasi. Tujuan utamanya adalah mengurangi duplikasi jalur, mempertahankan konteks pekerjaan, dan membuat perpindahan halaman dapat diprediksi.

## 2. Tujuan

- Menempatkan semua aksi **Tambah/Buat** pada konteks halaman yang membuat data tersebut.
- Membuat sidebar stabil, terikat pada layout, dan tidak melompat ke atas ketika navigasi Sistem & Audit digunakan.
- Menghilangkan item sidebar Tenaga Kerja yang menduplikasi daftar di halaman Petani, tanpa mencampur data, role, permission, atau scope.
- Menampilkan kode varietas dan kode unik pohon dengan label yang mudah dipahami.
- Memisahkan halaman Pemupukan dan Penyemprotan; Pembungaan dan Perkembangan Buah tetap satu tujuan singkat.
- Menjadikan Musim Panen halaman mandiri dan menjadikan Sesi Panen pusat untuk sesi/hasil panen serta laporan/ekspor.
- Mengonsolidasikan menu Penggunaan, Organisasi, Pengguna, dan Role & Permission menjadi satu item sidebar **Role & Permission**, tanpa mengubah hak akses masing-masing.
- Menetapkan sidebar sebagai navigasi lintas halaman. Tombol dalam halaman tidak digunakan sebagai pengganti link sidebar untuk membuka modul lain.

## 3. Bukan Tujuan

- Mengubah kontrak API, model data, permission, role, scope organisasi/wilayah, atau logika operasional.
- Menghapus data halaman Petani/Tenaga Kerja atau menyatukan aturan aksesnya.
- Mengubah format `variety_code`, `tree_code`, atau `tree_identity_number` yang ditetapkan backend.
- Menghilangkan data NIK/identitas pohon dari database atau API. Perubahan ini menyangkut label yang terlihat di UI.
- Mengubah musim, sesi, formula laporan, sanitasi ekspor, atau aturan pencatatan hasil panen.
- Menambahkan navigasi tersembunyi berbasis tombol aksi atau memperkenalkan modul baru tanpa pemetaan route dan permission.

## 4. Keputusan Produk yang Diusulkan

### 4.1 Petani dan Tenaga Kerja

**Rekomendasi:** hapus item **Tenaga Kerja** yang berdiri sendiri di sidebar, pertahankan kedua kategori pada halaman **Petani** sebagai pilihan/section yang jelas: **Petani** dan **Tenaga Kerja**. Ini mengurangi menu berulang karena kedua daftar telah tersedia dalam halaman yang sama.

Pemisahan tersebut hanya pada navigasi. Record, filter, formulir, role, permission, relasi penugasan/kepemilikan, dan pembatasan akses tetap terpisah. Halaman mempertahankan jenis terpilih ketika dibuka dari URL/filter yang didukung. Jika route Tenaga Kerja lama menjadi direct link atau bookmark, rute tersebut diarahkan ke halaman Petani dengan section Tenaga Kerja terpilih, setelah perilaku routing disetujui.

Jika implementasi tidak dapat mempertahankan pilihan section melalui URL/state yang stabil, menu Tenaga Kerja boleh tetap sebagai shortcut sidebar sementara; jangan membuat halaman/data duplikat. Rekomendasi final harus mengikuti validasi route aktual.

### 4.2 Administrasi: Role & Permission

Sidebar menampilkan satu item **Role & Permission** untuk kelompok administrasi identitas/akses yang saat ini tersebar sebagai Penggunaan, Organisasi, Pengguna, dan Role & Permission. Halaman tujuan menyediakan bagian yang jelas untuk **Penggunaan**, **Organisasi**, **Pengguna**, serta **Role & Permission** sesuai menu/permission yang memang tersedia.

Menu Audit Log, Log Sinkronisasi, Pusat QR, dan Pusat Data Terhapus tetap mengikuti struktur sidebar Sistem & Audit dan permission yang telah berlaku. Konsolidasi ini tidak membuat satu halaman memberi akses lintas organisasi atau lintas permission.

### 4.3 Panen

- **Musim Panen** tetap menjadi halaman mandiri. Hapus shortcut/button yang membuka Sesi Panen, Hasil Panen, Laporan, atau Ekspor dari halaman Musim Panen.
- **Sesi Panen** menjadi satu tujuan utama yang memuat dua bagian internal: **Sesi & Hasil Panen** serta **Laporan & Ekspor**.
- Bagian internal Sesi Panen bukan route/page baru. Gunakan tab/segmented control atau heading-anchor sesuai Design Spec dan kemampuan route, bukan tombol yang membawa pengguna ke modul lain.
- Hasil panen tetap terikat ke sesi yang sama. Filter/scope yang berlaku dipertahankan saat beralih di antara kedua bagian.

## 5. Kebutuhan Fungsional

| ID | Kebutuhan |
|---|---|
| `FR-NAV-01` | Tombol tambah/buat untuk entitas apa pun berada di area konten halaman daftar/detail yang relevan, bukan di navbar global atau header navigasi lintas modul. |
| `FR-NAV-02` | Aksi tambah memakai konteks halaman yang terlihat, misalnya **Tambah Desa** di halaman Desa dan **Tambah Pohon** di halaman Pohon/Kebun; aksi tetap mengikuti permission. |
| `FR-NAV-03` | Sidebar memiliki posisi dan perilaku layout yang stabil ketika halaman berganti, route berubah, atau halaman Sistem & Audit dipilih. |
| `FR-NAV-04` | Posisi scroll sidebar dipertahankan saat pengguna menavigasi antarhalaman; aktivasi route tidak memicu reset scroll ke atas kecuali menu baru memang tidak terlihat dan perlu dibawa ke viewport secara terukur. |
| `FR-NAV-05` | Menu Tenaga Kerja dihapus sebagai item sidebar redundan setelah halaman Petani menyediakan perpindahan yang jelas antara Petani dan Tenaga Kerja; akses tetap terpisah. |
| `FR-NAV-06` | Daftar dan detail Varietas Durian menampilkan kode varietas bersama nama varietas bila kode tersedia. Kode tidak dibuat/diedit client-side. |
| `FR-NAV-07` | Daftar/detail Pohon menggunakan label **Kode Pohon** untuk identitas unik yang relevan, bukan label teknis **NIK**. Nilai sumber yang sudah menjadi kode pohon dipertahankan. |
| `FR-NAV-08` | Status pohon memakai warna semantik yang konsisten, disertai teks status dan ikon/indikator nonwarna; setiap status domain yang dikenal tetap dapat dibedakan. |
| `FR-NAV-09` | Pemupukan dan Penyemprotan menjadi dua tujuan sidebar/halaman yang terpisah. Masing-masing halaman menampilkan jenis aktivitasnya sendiri. |
| `FR-NAV-10` | Pembungaan & Perkembangan Buah tetap satu tujuan/menu dengan label ringkas; pilihan jenis di dalamnya hanya berpindah bagian konten pada modul yang sama, tidak ke modul lain. |
| `FR-NAV-11` | Halaman Musim Panen tidak memiliki shortcut untuk berpindah ke Sesi/Hasil Panen maupun Laporan/Ekspor. |
| `FR-NAV-12` | Tujuan Sesi Panen memuat bagian **Sesi & Hasil Panen** dan **Laporan & Ekspor** dalam satu modul; laporan dan ekspor meneruskan filter/scope yang sama bila didukung. |
| `FR-NAV-13` | Item sidebar **Role & Permission** menjadi satu-satunya entry untuk bagian Penggunaan, Organisasi, Pengguna, dan Role & Permission. Konten bagian hanya tersedia bagi permission yang sesuai. |
| `FR-NAV-14` | Tombol dalam halaman tidak membuka modul lain sebagai halaman baru. Navigasi lintas modul dilakukan melalui sidebar; pengecualian internal hanya bagian/tampilan pada modul yang sama sebagaimana §4.3 dan §4.2. |
| `FR-NAV-15` | Link sidebar aktif tetap mencerminkan route. Refresh, direct link, tombol Back/Forward, dan navigasi keyboard mempertahankan tujuan/section yang dapat diakses. |

## 6. Pemetaan Sidebar Target

Struktur berikut menjadi target untuk item yang terdampak. Menu lain yang tidak disebut tetap mengikuti PRD sidebar sebelumnya dan permission runtime.

| Grup | Item target |
|---|---|
| Wilayah & Kepemilikan | Desa; Blok; Kebun; **Petani** (halaman berisi pilihan Petani dan Tenaga Kerja) |
| Pohon & Varietas | Varietas Durian; Pohon Durian; Pengukuran Pohon |
| Produk & Aktivitas | Produk Pertanian; Pemupukan; Penyemprotan; Pembungaan & Perkembangan Buah |
| Panen | Musim Panen; Sesi Panen |
| Sistem & Audit | Role & Permission; Pusat QR Code; Audit Log; Log Sinkronisasi; Pusat Data Terhapus (super_admin saja) |

Catatan: penamaan grup **Produk & Aktivitas** dan item yang tidak terdampak mengikuti spesifikasi/sidebar yang disetujui. **Penggunaan**, **Organisasi**, dan **Pengguna** merupakan bagian dari tujuan Role & Permission, bukan item sidebar tambahan.

## 7. Persyaratan Nonfungsional

- Perubahan mengikuti token warna, tipografi, aksesibilitas, dark mode, dan pola Android/Web pada design system yang ada.
- Sidebar mendukung keyboard, pembaca layar, viewport desktop/mobile, dan tetap usable saat konten utama panjang.
- Status pohon memenuhi kontras yang cukup di light/dark mode dan tidak hanya dibedakan melalui warna.
- Tombol aksi tambah menggunakan nama yang jelas, target interaksi sesuai platform, dan tidak bersaing dengan navigasi global.
- Semua route dan data yang ditampilkan tetap dibatasi permission, role, ownership, assignment, serta scope server.
- Tidak ada animasi dekoratif yang mengganggu; perpindahan route dan section bersifat langsung dan menghindari scroll jump.

## 8. Kriteria Penerimaan

- [ ] Tidak ada aksi **Tambah/Buat** entitas di navbar global; aksi tersedia di halaman konteksnya.
- [ ] Sidebar stabil dan scroll-nya tidak melompat ke atas ketika memilih menu Sistem & Audit.
- [ ] Menu Tenaga Kerja tidak redundan dengan halaman Petani, dan pengguna tetap dapat mengakses bagian Tenaga Kerja dengan permission yang benar.
- [ ] Kode varietas terlihat bersama nama varietas pada daftar/detail.
- [ ] UI Pohon tidak menampilkan label “NIK”; label **Kode Pohon** digunakan dan nilainya tidak berubah.
- [ ] Status pohon mempunyai kombinasi warna dan label teks yang konsisten serta aman untuk color-blind users.
- [ ] Pemupukan dan Penyemprotan dipisah; Pembungaan & Perkembangan Buah tetap satu tujuan yang ringkas.
- [ ] Musim Panen tidak memiliki shortcut menuju Sesi/Hasil, Laporan, atau Ekspor.
- [ ] Sesi Panen menyediakan bagian Sesi & Hasil Panen dan Laporan & Ekspor dalam satu modul dengan scope/filter konsisten.
- [ ] Sidebar hanya memiliki satu entry Role & Permission untuk Penggunaan, Organisasi, Pengguna, dan Role & Permission; akses tiap bagian tetap diotorisasi.
- [ ] Perpindahan lintas modul dilakukan melalui sidebar; tombol aksi kontekstual tidak diam-diam memindahkan halaman.
- [ ] Permission, scope, direct link, dan navigasi Back/Forward tidak berubah menjadi akses yang lebih luas.

## 9. Dependensi dan Risiko

1. Perlu audit implementasi untuk memastikan halaman Petani memang memuat daftar Tenaga Kerja dan bagaimana pilihan jenis disimpan di route/query.
2. Verifikasi apakah halaman Role & Permission dapat memuat Penggunaan, Organisasi, dan Pengguna dalam satu route sambil tetap menghormati permission per bagian.
3. Pemetaan route Sidebar, Pengukuran Pohon, aktivitas, serta laporan/ekspor sesi perlu diverifikasi terhadap implementasi yang tersedia.
4. `durian_varieties.code` tersedia dan unik menurut kamus data, tetapi kelengkapan data aktual perlu diperiksa; record tanpa kode harus diberi fallback jujur dan alur pengisian ditentukan.
5. Basis data membedakan `tree_code` dan `tree_identity_number`; produk perlu mengonfirmasi field mana yang harus tampil sebagai **Kode Pohon** sebelum implementasi agar kode yang benar tidak tertukar.
6. Perubahan struktur sidebar dan panen berdampak pada direct links/bookmarks; rute lama perlu tetap kompatibel atau diarahkan ke tujuan yang sesuai.
