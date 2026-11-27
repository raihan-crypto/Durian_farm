# Design Spec — Landing Page Durian Farm

- **Status**: `DRAFT` (acuan desain halaman publik & cek QR)
- **Versi**: 2.0
- **Tanggal**: 2026-11-26
- **Produk**: **Durian Farm**
- **Platform**: Website publik responsif, prioritas mobile dan desktop
- **PRD acuan**: [`durian-farm-api/docs/PRD.md`](../../../durian-farm-api/docs/PRD.md)
- **PRD fitur terkait**: [`PRD_KEBUN_DAN_WILAYAH.md`](../business/PRD_KEBUN_DAN_WILAYAH.md)
- **Design system dan aksesibilitas**: [`DESIGN_SPEC.md`](./DESIGN_SPEC.md), [`UI_UX_GUIDELINES.md`](../../../durian-farm-api/docs/UI_UX_GUIDELINES.md)

> Spec ini merancang halaman publik untuk mengenalkan produk dan mengarahkan pengguna ke fungsi yang sudah tercakup PRD. Ia tidak menambahkan kemampuan produk, klaim bisnis, atau kontrak API baru. Registrasi owner masih mengikuti status PRD terkait dan hanya ditampilkan sebagai CTA setelah alurnya disepakati.

## 1. Tujuan

Landing page membantu pengunjung memahami dalam beberapa detik apa itu Durian Farm, data apa yang dapat dikelola, dan ke mana harus melanjutkan. Halaman terasa profesional dan dapat dipercaya melalui tipografi yang nyaman dibaca, copy yang faktual, warna tenang, dan hierarki yang jelas.

Landing page adalah pintu masuk ke sistem, bukan dashboard pemasaran yang penuh angka, kartu fitur, testimoni, atau ilustrasi dekoratif. Aksi utama yang selalu tersedia adalah **Masuk**. Pengunjung publik juga dapat menuju **Cek informasi pohon** melalui QR sesuai ruang lingkup PRD.

## 2. Prinsip desain

1. **Tenang dan jelas.** Satu judul utama, satu penjelasan ringkas, satu aksi utama.
2. **Faktual.** Klaim hanya menjelaskan kemampuan yang tertulis di PRD: pengelolaan kebun/wilayah/pohon, histori aktivitas dan panen, akses sesuai role, aplikasi lapangan offline-first, serta halaman informasi publik QR yang terbatas.
3. **Baca dahulu, dekorasi belakangan.** Hindari latar ramai, teks tipis, blok teks panjang, dan visual yang bersaing dengan CTA.
4. **Gunakan contoh yang nyata.** Screenshot produk hanya boleh memakai antarmuka yang benar-benar ada, data demonstrasi yang jelas bukan data produksi, dan tidak memuat PII. Jangan membuat angka dashboard palsu.
5. **Sederhana bagi pengunjung baru.** Jangan memaksa pengunjung memilih role, membaca tur produk, atau mendaftar sebelum memahami fungsi utama.
6. **Aksesibilitas dan responsivitas sejak awal.** Gunakan semantic HTML, navigasi keyboard, teks yang dapat diperbesar, kontras memadai, dan layout yang tidak mengandalkan hover.

## 3. Struktur halaman

Gunakan satu halaman dengan maksimal empat bagian isi. Hindari navbar bertingkat.

### 3.1 Header

- Wordmark teks **Durian Farm** di kiri; gunakan logo hanya jika identitas merek final tersedia.
- Navigasi singkat: **Fitur**, **Cek QR**. Tautan menggulir ke bagian halaman yang sesuai.
- Aksi teks/tombol **Masuk** di kanan.
- Tombol **Daftar akun** hanya tampil bila self-registration untuk role yang relevan sudah disepakati PRD dan aktif di sistem. Bila belum, jangan menampilkan CTA yang mengarah ke alur belum pasti.
- Header tidak perlu sticky pada desktop. Pada mobile, gunakan header ringkas dengan tombol menu yang aksesibel bila tautan tidak muat; jangan membuat menu hanya dapat digunakan dengan hover.

### 3.2 Hero

**Copy rekomendasi**

- Eyebrow: `Sistem Informasi Perkebunan Durian`
- H1: **Kelola data kebun durian dengan lebih teratur.**
- Deskripsi: `Catat kebun, pohon, kegiatan perawatan, dan hasil panen dalam satu sistem.`
- Aksi utama: **Masuk**
- Aksi sekunder: **Cek informasi pohon**

Hindari klaim seperti “meningkatkan hasil panen”, “menghemat biaya”, “paling akurat”, “aman 100%”, atau angka produktivitas yang belum dibuktikan PRD. Jangan memakai slogan generik berlapis seperti “masa depan pertanian dimulai hari ini”.

**Komposisi**

- Desktop: layout dua kolom sederhana, copy di kiri dan satu visual produk yang tenang di kanan. Batasi lebar teks agar H1 dan deskripsi mudah dipindai.
- Mobile: copy dan kedua aksi tampil sebelum visual; aksi utama mudah dijangkau. Visual boleh dihilangkan bila membuat halaman terlalu panjang atau sulit dibaca.
- Visual pilihan: cuplikan aktual halaman daftar kebun/pohon yang dianonimkan, atau diagram tipografi sederhana `Desa → Blok → Kebun → Pohon`. Jangan menampilkan chart dekoratif, metrik rekaan, mockup ponsel 3D, ilustrasi AI generik, buah durian terapung, atau foto stok yang tidak terkait produk.

### 3.3 Bagian “Yang dapat dikelola”

Judul: **Data perkebunan dalam satu alur kerja.**

Tampilkan tiga baris editorial atau tiga kolom tanpa kartu tebal:

| Judul | Copy |
|---|---|
| Kebun dan pohon | Kelola susunan wilayah, data kebun, pohon, varietas, dan pengukuran. |
| Kegiatan dan panen | Simpan riwayat pemeliharaan, perkembangan tanaman, dan hasil panen. |
| Pencatatan lapangan | Catat kegiatan melalui aplikasi mobile; data dapat disimpan saat offline dan disinkronkan ketika koneksi tersedia. |

Jangan mengulang CTA pada tiap baris. Jangan memasukkan IoT operasional, prediksi AI, keuangan, marketplace, atau fitur di luar cakupan awal PRD.

### 3.4 Bagian publik QR

Judul: **Periksa informasi pohon.**

Deskripsi: `Masukkan kode atau tautan QR untuk melihat informasi pohon yang tersedia bagi publik.`

- Sediakan satu field berlabel **Kode QR pohon atau tautan QR** dan tombol **Cek informasi**.
- Hasil menampilkan informasi yang diizinkan publik saja. Jangan menampilkan data pribadi pemilik, koordinat presisi, UUID internal, atau informasi internal.
- Loading: **Memeriksa informasi pohon…**; empty/error: jelaskan QR tidak ditemukan/tidak aktif dan cara memeriksa ulang; jangan menyatakan pohon tidak ada bila hanya lookup gagal.
- Aksi login tidak dicampur ke dalam form QR.

Bagian ini merujuk pada kemampuan halaman QR publik PRD. Jika lookup QR tidak tersedia pada deployment, sembunyikan form dan tampilkan CTA **Masuk** saja; jangan meninggalkan kontrol yang gagal.

### 3.5 Footer

- Teks singkat: **Durian Farm — Sistem Informasi Manajemen Perkebunan Durian.**
- Tampilkan hanya tautan kebijakan, kontak, atau bantuan yang benar-benar tersedia dan disetujui.
- Hindari logo mitra, badge sertifikasi, nomor pengguna, testimoni, dan klaim sosial yang belum diverifikasi.

## 4. Alur pengunjung

```mermaid
flowchart TD
    A[Landing page Durian Farm] --> B[Masuk]
    A --> C[Cek informasi pohon via QR]
    B --> D[Login]
    D --> E[Dashboard sesuai role dan izin]
    C --> F{Hasil lookup}
    F -->|Tersedia| G[Informasi publik pohon]
    F -->|Tidak tersedia| H[Pesan netral dan opsi periksa ulang]
```

Alur **Daftar akun** hanya ditambahkan setelah PRD dan sistem menetapkan self-registration untuk role yang dituju. Jika diaktifkan, pendaftaran akun dan pendaftaran kebun harus dibedakan sesuai PRD fitur Kebun dan Wilayah; jangan menyatakan kebun berhasil dibuat pada saat akun saja yang berhasil dibuat.

## 5. Copywriting dan gaya bahasa

- Bahasa utama: Bahasa Indonesia, lugas, ramah, profesional.
- Gunakan kalimat aktif dan kata kerja konkret: **Masuk**, **Cek informasi**, **Kelola**, **Catat**, **Lihat**.
- Satu pesan menjelaskan satu hal. Hindari jargon teknis seperti API, multi-tenant, delta sync, payload, endpoint, atau RBAC.
- Hindari bahasa hiperbolik, urgensi palsu, slogan abstrak, emoji dekoratif, tanda seru berulang, dan jargon startup.
- Jelaskan keterbatasan secara jujur. Contoh: informasi QR yang ditampilkan terbatas untuk publik; aplikasi mobile menyinkronkan data saat koneksi tersedia.
- Copy tidak menyebut fitur atau hasil yang belum dinyatakan PRD.

## 6. Sistem visual

### 6.1 Warna

Gunakan token semantic dari [`DESIGN_SPEC.md`](./DESIGN_SPEC.md), terutama hijau hutan redup, latar netral hangat, permukaan sederhana, dan warna teks utama/sekunder. Landing page tidak membuat palet baru.

- Light mode: latar terang lembut, permukaan putih/netral, teks gelap jelas, aksen hijau hanya pada aksi dan penanda penting.
- Dark mode: ikuti preferensi sistem dengan pilihan tema yang tersedia di produk; latar charcoal kehijauan dan semantic tokens yang sama. Jangan memakai hitam pekat atau teks abu-abu redup.
- CTA utama harus kontras dan tampak sebagai satu aksi primer. CTA sekunder menggunakan outline atau tampilan teks.
- Setiap teks/komponen mengikuti rasio kontras pada design system dasar dan harus diverifikasi pada kedua tema.

### 6.2 Tipografi, lembar spesimen, dan ruang

- Gunakan pasangan sans-serif humanis (`Plus Jakarta Sans` / `Inter` / system sans) dengan judul editorial serif (`Newsreader` / `Georgia`) yang tenang pada H1 hero, serta monospace `tabular-nums` untuk contoh kode pohon dan input token QR.
- Ukuran isi minimal `16px`; H1 desktop `40–50px` dengan `line-height: 1.12` dan lebar maksimum `18–20ch`; panjang baris deskripsi `52–65ch`.
- Visual pendamping hero berupa **Kartu Indeks Hierarki Perkebunan (*Field Ledger Specimen*)** yang memperlihatkan alur nyata `Desa → Blok → Kebun → Pohon` beserta contoh format kode sistem (`06.05.01.02-BWR-0001` berlabel jelas *Contoh format nomor induk sistem*) — bukan bulatan angka generik `1-2-3-4`, bukan chart palsu, dan bukan ilustrasi AI.
- Bagian alur kerja menggunakan kolom editorial bergaris *hairline* tipis tanpa kotak bayangan berat; panel **Periksa informasi pohon** dirancang menyerupai instrumen lacak lapangan yang fokus dan rapi.

### 6.3 Foto dan produk visual

- Jika memakai foto, pilih foto kebun durian nyata dengan komposisi tenang dan lisensi/izin yang jelas. Foto tidak boleh memuat informasi lokasi sensitif atau orang tanpa izin.
- Prioritaskan cuplikan produk yang benar-benar tersedia daripada ilustrasi generik. Samarkan nama, nomor telepon, koordinat, token QR, dan data pribadi.
- Gunakan satu visual utama maksimal pada hero. Jangan memakai carousel, video autoplay, lottie, blob gradient, atau kumpulan ikon dekoratif.

## 7. Responsivitas

- **Mobile (≤ 600px):** satu kolom, navigasi ringkas, tombol utama lebar penuh bila membantu target sentuh, QR form vertikal, visual opsional di bawah CTA.
- **Tablet (601–900px):** satu atau dua kolom sesuai ruang; jangan memampatkan copy atau kontrol.
- **Desktop (> 900px):** container terpusat, hero dua kolom, bagian fitur tetap ringkas, QR form tidak melebar tanpa batas.
- Tidak ada scroll horizontal pada lebar 320px; teks panjang membungkus; zoom browser 200% tidak memotong CTA atau navigasi.
- Hover hanya sebagai tambahan, seluruh kontrol dapat dioperasikan dengan sentuh dan keyboard.

## 8. Aksesibilitas, status, dan gerak

- Ikuti WCAG 2.2 AA serta standar umum pada design system: kontras teks, target sentuh minimal 48 × 48px/dp, fokus keyboard jelas, label form semantik, dan nama aksesibel untuk kontrol ikon.
- Struktur heading berurutan: satu H1, lalu H2 per bagian. Gunakan landmark `header`, `main`, dan `footer`.
- Tautan lompat **Lewati ke konten utama** tersedia untuk keyboard.
- QR input memakai label permanen; error terkait field dan dibacakan screen reader; status loading diumumkan tanpa memindahkan fokus secara tiba-tiba.
- Hindari animasi dekoratif. Transisi jika ada singkat dan non-esensial; hormati `prefers-reduced-motion`. Tidak ada parallax, carousel otomatis, video latar, atau konten bergerak terus.
- Halaman ringan dan tetap dapat digunakan pada koneksi lambat; gambar dioptimasi dan dimuat hanya bila diperlukan.

## 9. SEO dan metadata

- **Title:** `Durian Farm | Pengelolaan Data Perkebunan Durian`
- **Meta description:** `Kelola data kebun, pohon durian, kegiatan perawatan, dan hasil panen melalui Durian Farm.`
- Gunakan canonical dan Open Graph hanya sesuai domain produksi yang telah ditetapkan. Jangan membuat URL produksi atau domain contoh sebagai fakta.
- Gunakan satu favicon/wordmark produk yang konsisten bila aset brand final tersedia.

## 10. Acceptance criteria

- [ ] Pengunjung memahami fungsi Durian Farm dari H1 dan deskripsi tanpa harus menggulir.
- [ ] Nama produk konsisten ditulis **Durian Farm**.
- [ ] Aksi **Masuk** jelas sebagai aksi utama; CTA pendaftaran hanya muncul bila didukung keputusan PRD dan implementasi.
- [ ] Aksi publik QR mudah ditemukan dan hanya menampilkan data publik yang diizinkan.
- [ ] Copy hanya menyebut fungsi yang didukung PRD dan tidak memakai angka/hasil/klaim yang belum dibuktikan.
- [ ] Halaman maksimal memiliki satu visual dominan dan tidak memakai elemen dekoratif atau animasi berlebihan.
- [ ] Teks nyaman dibaca pada mobile dan desktop, termasuk zoom 200% dan ukuran font besar.
- [ ] Semua kontrol dapat dioperasikan melalui keyboard dan screen reader; fokus terlihat.
- [ ] Light/dark mode memakai semantic tokens yang konsisten dan memenuhi kontras.
- [ ] Empty, loading, dan error state QR menjelaskan status dan tindakan berikutnya dengan jelas.
- [ ] Tidak ada data pribadi atau angka demonstrasi yang disajikan seolah data riil.

## 11. Batas dan penyelarasan dengan PRD

PRD dasar mendukung pengelolaan data kebun/pohon/aktivitas/panen, akses dashboard sesuai role, aplikasi mobile offline-first, dan QR publik terbatas. Ia belum mendefinisikan landing page pemasaran, identitas visual brand final, domain produksi, atau CTA registrasi mandiri owner. Karena itu, struktur visual dan copy pada dokumen ini adalah usulan UX; CTA **Daftar akun**, cerita merek, tautan bantuan, serta visual brand harus diselaraskan dengan PRD dan kemampuan yang telah disetujui sebelum implementasi.
