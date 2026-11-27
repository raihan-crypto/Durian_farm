# Design Spec Web — Sidebar dan Dashboard Durian Farm

- **Status**: `DRAFT` — provider cuaca dan periode hasil panen masih perlu dikonfirmasi.
- **Versi**: 0.1
- **Tanggal**: 2026-11-27
- **PRD**: [`PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md`](../business/PRD_WEB_SIDEBAR_DASHBOARD_REDESIGN.md)
- **PRD induk**: [`PRD_SISTEM_DURIAN_FARM.md`](../business/PRD_SISTEM_DURIAN_FARM.md)
- **Design system**: [`DESIGN_SPEC.md`](./DESIGN_SPEC.md) dan [`PRODUCT_DESIGN_SPEC.md`](./PRODUCT_DESIGN_SPEC.md)

> Spesifikasi ini hanya mengatur UI/UX navigasi sidebar dan dashboard web. Tidak mengubah fitur, data, role, permission, scope, API, atau aturan bisnis. Backend tetap menjadi sumber otorisasi dan angka.

> **Catatan revisi:** Untuk pola aksi tambah di halaman, sidebar stabil, konsolidasi Petani/Tenaga Kerja, label kode, halaman aktivitas, dan susunan Panen terbaru, gunakan [`WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS_DESIGN_SPEC.md`](./WEB_UI_NAVIGATION_AND_MINOR_IMPROVEMENTS_DESIGN_SPEC.md) bersama PRD revisinya. Jika terdapat perbedaan, revisi terbaru menjadi acuan setelah disetujui.

## 1. Tujuan UX

- Membantu pengguna memahami letak halaman dari kategori pekerjaan, bukan detail teknis sistem.
- Membuat grup menu dapat disembunyikan tanpa mengaburkan bahwa judul grup bukan halaman.
- Memprioritaskan informasi dashboard: cuaca, wilayah, pohon, petani/tenaga kerja, panen, dan sinkronisasi.
- Menjaga tampilan tenang, terbaca, konsisten dengan style Durian Farm, dan tidak padat.
- Menampilkan keadaan data secara jujur: tersedia, kosong, loading, gagal, tidak berizin, dan tidak tersedia.

## 2. Model Navigasi Sidebar

### 2.1 Hirarki

```text
Dashboard                                  [link langsung]

Wilayah & Kepemilikan                      [accordion]
  Desa                                      [link]
  Blok                                      [link]
  Kebun                                     [link]
  Petani                                    [link]
  Tenaga Kerja                              [link]

Pohon & Varietas                            [accordion]
  Varietas Durian                           [link]
  Pohon Durian                              [link]
  Pengukuran Pohon                          [link]

Produk & Aktivitas                          [accordion]
  Produk Pertanian (Pupuk)                  [link]
  Pemupukan                                 [link]
  Penyemprotan                              [link]
  Pembungaan & Perkembangan Buah             [link]

Panen                                      [accordion]
  Musim Panen                               [link]
  Sesi Panen                                [link → berisi Data Hasil Panen]

Sistem & Audit                              [accordion]
  Pengguna                                   [link]
  Role & Permission                         [link]
  Pusat QR Code                             [link]
  Audit Log                                 [link]
  Log Sinkronisasi                          [link]
  Pusat Data Terhapus                       [super_admin saja]
```

### 2.2 Perilaku grup accordion

- Judul grup adalah tombol expand/collapse dengan chevron, bukan tautan ke halaman.
- Gunakan tombol semantik dengan `aria-expanded` dan `aria-controls`. Enter/Space membuka atau menutup grup.
- Klik link anak menavigasi ke halaman, menandai satu anak sebagai aktif, lalu menutup drawer pada layar sempit.
- Saat direct link/refresh membuka halaman anak, grup induk terbuka agar lokasi halaman terlihat.
- Jika grup yang berisi halaman aktif ditutup, tampilkan indikator aktif pada nama grup dan sediakan cara jelas untuk membukanya kembali.
- Link aktif memakai teks, ikon, dan latar yang konsisten; jangan hanya memakai garis warna.
- Grup tanpa item yang boleh dilihat oleh role saat ini disembunyikan.
- **Pusat Data Terhapus** hanya tersedia untuk `super_admin`. **Pusat QR Code** berada di Sistem & Audit tetapi tetap memerlukan permission QR yang berlaku.
- Jangan membuat link ke route yang belum tersedia tanpa rencana implementasi. Item yang memakai halaman bersama harus membuka tab/filter yang tepat.

### 2.3 Desktop, tablet, dan mobile web

- Desktop: sidebar tetap di kiri dan dapat diciutkan. Kontrol ciutkan sidebar terpisah dari accordion grup.
- Sidebar ciut: ikon bermakna dengan tooltip/nama aksesibel. Judul grup tetap bukan link.
- Tablet/lebar kecil: sidebar menjadi drawer dengan scrim; navigasi sukses menutup drawer.
- Keyboard: fokus terlihat dan berurutan sesuai menu; `Esc` menutup drawer; status halaman aktif diumumkan screen reader.
- Breadcrumb dan judul halaman memakai nama tujuan yang sama.

### 2.4 Perilaku berdasarkan role

- Tampilkan menu sesuai permission aktual, bukan asumsi berdasarkan nama role.
- Petani dan Tenaga Kerja adalah dua tujuan berbeda. Template daftar boleh sama, tetapi filter tipe, data, dan aksi harus sesuai role/scope.
- Pemerintah Desa tidak melihat kontrol yang hanya untuk admin.
- Pengguna non-super-admin tidak melihat Pusat Data Terhapus.
- Route yang dibuka langsung tanpa izin menampilkan pesan akses ditolak tanpa membocorkan data.

## 3. Struktur Dashboard

### 3.1 Urutan konten

1. Pertahankan global header/topbar untuk judul/breadcrumb, identitas, kontrol tema, dan aksi yang memang sudah tersedia.
2. **Panel cuaca** menjadi blok konten pertama di dashboard, membentang penuh area konten.
3. **Ringkasan Wilayah Perkebunan**: jumlah/tautan Desa, Blok, dan Kebun dalam scope akun.
4. Strip/grid metrik:
   - Total Pohon Durian.
   - Jumlah Petani.
   - Jumlah Tenaga Kerja.
   - Total Hasil Panen beserta unit dan periode.
5. **Status Sinkronisasi Mobile** sebagai informasi penting yang mudah ditemukan. Tautan log hanya bagi pengguna berizin.

Metrik 2–5 ditata dalam strip ledger atau grid responsif, bukan kartu bertumpuk. Wilayah dapat menjadi satu panel ringkas. Hindari mengulang angka yang sama di hero, kartu, dan tabel.

### 3.2 Header dan konteks

- Sapaan/nama pengguna dan role/scope ditampilkan jika sudah tersedia dan bermanfaat.
- Gunakan satu label halaman, **Dashboard** atau **Ringkasan**, secara konsisten.
- **Perbarui** memuat ulang ringkasan, menampilkan proses, dan mencegah request ganda.
- Aksi tambah/daftarkan kebun hanya muncul bagi role berizin. Owner tanpa kebun mendapat satu CTA **Daftarkan kebun**.

## 4. Panel Cuaca

- Data berasal dari API/provider cuaca yang dikonfigurasi; jangan mengarang kondisi, prakiraan, nilai, atau provider.
- Hierarki: label **Cuaca**, lokasi yang dirujuk, kondisi/nilai beserta satuan bila tersedia, waktu pembaruan, dan aksi perbarui bila didukung.
- Ikon melengkapi teks dan tidak menggantikan label.
- Desktop: satu panel horizontal penuh lebar. Mobile/tablet: isi membungkus tanpa scroll horizontal.
- State wajib:
  - **Memuat**: indikator sederhana berlabel.
  - **Tersedia**: data provider, lokasi, dan timestamp jika API menyediakannya.
  - **Belum tersedia**: API tidak memberikan data untuk lokasi.
  - **Gagal memuat**: penjelasan ringkas dan **Coba lagi** bila tersedia.
- Error cuaca hanya berlaku pada panel; metrik dashboard lain tetap dapat digunakan.
- Data cache/kedaluwarsa harus menunjukkan waktu update yang benar, bukan kesan real-time.
- Bila akun mempunyai beberapa kebun/lokasi, jangan memilih lokasi cuaca secara diam-diam jika aturan/API belum menentukan.

## 5. Metrik dan Perilaku Data

### 5.1 Wilayah

- Label metrik: **Desa**, **Blok**, **Kebun**.
- Nilai dan tautan dibatasi scope. Tautan hanya aktif bila permission tersedia.
- Metrik yang tidak dapat dilihat role disembunyikan atau mengikuti payload API yang diizinkan; jangan isi nol palsu.

### 5.2 Pohon dan aktor

- **Total Pohon Durian** memakai count server untuk scope dashboard yang sama.
- **Petani** dan **Tenaga Kerja** selalu menjadi dua angka dengan label berbeda; jangan dijumlah menjadi satu metrik pelaku.
- Tautan membuka halaman masing-masing hanya jika permission tersedia.

### 5.3 Hasil panen

- Tampilkan nilai dengan unit yang disediakan API, misalnya kilogram dan/atau jumlah buah hanya bila tersedia.
- Tampilkan periode sumber. Jika backend tidak mengirim periode atau keputusan produk belum ada, jangan memberi label “Total” yang menyesatkan; tandai periode untuk dikonfirmasi sebelum implementasi.
- Tautan membuka halaman **Sesi Panen** pada scope yang sama. Data Hasil Panen berada di dalam halaman/detail sesi, bukan menu terpisah.

### 5.4 Sinkronisasi mobile

- Status harus berupa teks, misalnya **Normal/Tersinkron**, **Perlu ditinjau**, **Gagal**, atau **Konflik**, sesuai respons aktual API.
- Jangan menyimpulkan sync sukses hanya karena perangkat online.
- Admin berizin dapat membuka **Log Sinkronisasi**; role lain tidak melihat detail log.
- Jika ringkasan sync tidak tersedia, tampilkan **Status sinkronisasi belum tersedia**, bukan status normal.
- Ikon/warna hanya penguat; label tetap terlihat pada tema terang, gelap, dan grayscale.

## 6. State Dashboard

| State | Perilaku UI |
|---|---|
| Memuat pertama kali | Kerangka dashboard dengan skeleton sederhana; jangan tampilkan angka `0` sementara. |
| API parsial berhasil | Panel gagal menunjukkan error sendiri; data valid dari panel lain tetap tersedia. |
| Data tersedia | Nilai, unit/periode, lokasi, dan waktu update sesuai respons. |
| Kosong | Jelaskan belum ada data dalam scope; bedakan dari gagal memuat. |
| Error | Pesan ringkas dan **Coba muat ulang**; pertahankan nilai lama jika masih valid, dengan waktu data yang jelas. |
| Scope terbatas | Hanya tampilkan metrik yang diizinkan; jangan mengungkapkan data di luar scope. |
| Owner tanpa kebun | Satu empty state dan CTA **Daftarkan kebun**, tanpa menyatakan kebun sudah dibuat. |
| Dark mode/teks besar | Kontras, hierarki, dan angka tetap terbaca tanpa kehilangan informasi. |

## 7. Visual dan Komponen

- Gunakan arah **Botanical Field Ledger** dan semantic color tokens dari design system yang ada.

| Token | Light | Dark |
|---|---|---|
| `primary` | `#2B593F` | `#8FC09E` |
| `background` | `#F7F6F2` | `#121613` |
| `surface` | `#FFFFFF` | `#191F1B` |
| `surfaceRaised` | `#EFEFE9` | `#212923` |
| `textPrimary` | `#18201A` | `#ECEFE9` |
| `textSecondary` | `#4E5A50` | `#A8B3AA` |
| `divider` | `#E2E4DC` | `#2A332C` |

- Isi web 15–16px sesuai kepadatan; judul dashboard kuat dan singkat.
- Angka pohon, luas, hasil, tanggal menggunakan angka tabular; unit terpisah dan jelas.
- Permukaan sederhana dengan garis halus. Hindari card-inside-card, gradient KPI, bayangan tebal, emoji, dan ikon simbol teks.
- Header accordion dan area kontrol cukup besar untuk diklik; ikon selalu disertai nama aksesibel.

## 8. Aksesibilitas dan Responsivitas

- Target WCAG 2.2 AA: kontras teks normal ≥ 4.5:1, teks besar ≥ 3:1, komponen dan fokus ≥ 3:1.
- Fokus keyboard terlihat. Urutan fokus sidebar mengikuti urutan visual.
- Accordion mempunyai nama aksesibel dan keadaan terbuka/tertutup diumumkan; link aktif menggunakan `aria-current="page"`.
- Pada layar sempit, sidebar menjadi drawer dan dashboard satu kolom; tidak ada scroll horizontal.
- Zoom 200% tidak memotong menu, cuaca, atau metrik.
- Status tidak disampaikan dengan warna saja; cuaca menyebutkan satuan/label yang berasal dari API.

## 9. Gerak dan Feedback

- Tidak menggunakan animasi dekoratif atau transisi yang menunda navigasi.
- Buka/tutup accordion berlangsung singkat dan tetap jelas tanpa animasi.
- Hormati `prefers-reduced-motion`; loading menggunakan indikator statis/sederhana.

## 10. Kriteria Penerimaan UX/UI

- Judul grup dipahami sebagai kontrol buka/tutup, bukan halaman.
- Pengguna menemukan halaman melalui lima grup; Petani dan Tenaga Kerja jelas berbeda.
- Halaman aktif tetap dapat ditemukan saat sidebar diciutkan atau grup ditutup.
- Pusat QR berada di Sistem & Audit tanpa perubahan permission.
- Pusat Data Terhapus hanya ditampilkan kepada `super_admin`.
- Panel cuaca menjadi konten dashboard teratas dan memiliki state data tersedia, loading, unavailable, dan gagal.
- Dashboard menampilkan wilayah, pohon, Petani, Tenaga Kerja, hasil panen, dan sinkronisasi dengan scope, satuan, serta periode yang benar.
- Gagal memuat dan data tidak tersedia tidak ditampilkan sebagai nol atau status normal.
- Light/dark mode, keyboard, screen reader, layar sempit, dan zoom tetap nyaman digunakan.

## 11. Hal yang Belum Final

1. Provider/field cuaca dan pemilihan lokasi mengikuti integrasi API yang tersedia; rinciannya belum disebut.
2. Periode hitung hasil panen pada dashboard mengikuti API/keputusan produk.
3. **Data Hasil Panen** sudah dikonfirmasi menjadi bagian halaman Sesi Panen, bukan menu terpisah.
4. Route atau filter untuk item menu baru harus dipastikan sebelum implementasi; jangan menggandakan halaman/API hanya untuk menghasilkan item menu.
