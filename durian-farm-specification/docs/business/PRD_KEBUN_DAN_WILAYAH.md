# PRD Fitur — Kebun dan Wilayah

- **ID**: `FEAT-GARDEN-TERRITORY-01`
- **Status**: `DRAFT` (usulan; belum menjadi kontrak implementasi)
- **Versi**: 1.0
- **Tanggal**: 2026-11-25
- **Modul**: Registrasi Owner, Kebun, Wilayah, Pohon, Otorisasi
- **Repository terdampak saat implementasi**: specification, API, web; mobile bila daftar kebun/sync lokal ikut diubah
- **PRD dasar**: [`durian-farm-api/docs/PRD.md`](../../../durian-farm-api/docs/PRD.md)
- **Design spec**: [`DESIGN_SPEC.md`](../design/DESIGN_SPEC.md)
- **Aturan terverifikasi**: [`BUSINESS_RULES.md`](BUSINESS_RULES.md), [`RBAC_AND_SECURITY_MATRIX.md`](../security/RBAC_AND_SECURITY_MATRIX.md), [`API_CONTRACTS_V1.md`](../api/API_CONTRACTS_V1.md)

> Dokumen ini adalah PRD fitur tambahan untuk kebutuhan Kebun dan Wilayah. Dokumen ini tidak mengubah PRD dasar sampai ditinjau dan disetujui. Status `DRAFT` juga berarti dampak pada role, kontrak API, dan onboarding perlu dianalisis sebelum implementasi.

## 1. Latar Belakang

Owner baru perlu menyelesaikan pembuatan akun dengan singkat. Pemilihan desa dan blok dipindahkan dari formulir registrasi awal ke dashboard setelah akun berhasil dibuat. Setelah lokasi kebun lengkap, pengguna membutuhkan daftar **Kebun Saya** yang dapat dicari, dibuka untuk melihat rincian, dan dikelola sesuai izin.

Daftar kebun perlu memperlihatkan konteks lokasi, pemilik, luas, serta ringkasan pohon. Data harus tetap terisolasi: owner hanya melihat kebun yang memiliki hubungan kepemilikan aktif dengannya; pemilik lain tidak dapat melihat kebun tersebut kecuali ia juga tercatat sebagai owner aktif. Otorisasi tetap diberlakukan di backend.

## 2. Tujuan dan Bukan Tujuan

### Tujuan

- Menyingkat pendaftaran akun dengan memindahkan pemilihan desa/blok ke dashboard.
- Membantu owner melihat seluruh kebun yang menjadi miliknya dan menelusuri detailnya.
- Menyediakan pencarian kebun yang mudah digunakan pada ponsel dan desktop.
- Menyediakan tindakan lihat, tambah, ubah, dan hapus kebun sesuai izin serta aturan ketergantungan data.
- Menampilkan ringkasan pohon yang mudah dipahami tanpa memadatkan seluruh detail ke dalam satu baris.
- Menjaga isolasi data menurut hubungan kepemilikan, penugasan, role, dan cakupan wilayah yang berlaku.

### Bukan Tujuan

- Mengubah aturan bisnis hierarki desa → blok → kebun → pohon.
- Mengubah role atau memberi izin akses lintas pemilik.
- Menghapus batas otorisasi backend dengan mengandalkan filter UI.
- Mengubah aturan historis pohon, pengukuran, aktivitas, atau panen.
- Menetapkan bukti legal kepemilikan atau alur persetujuan baru yang belum disepakati.
- Menghapus kebun secara permanen atau menghapus pohon/riwayat secara massal.

## 3. Pengguna dan Cakupan Akses

| Aktor | Daftar yang dapat dilihat | Tindakan yang ditampilkan |
|---|---|---|
| `petani` / owner | Hanya kebun dengan relasi kepemilikan aktif pada profil owner yang terkait ke akun | Lihat dan kelola kebun sesuai permission backend; tidak dapat melihat kebun owner lain tanpa relasi kepemilikan aktif |
| `tenaga_kerja` | Kebun dan blok dengan penugasan aktif | Lihat kebun untuk tugas lapangan; tindakan kelola hanya jika permission memang diberikan |
| `pemerintah_desa` | Kebun dalam desa pada cakupan akunnya | Lihat ringkasan wilayah dan tindakan yang diizinkan role; bukan kontrol kelola kebun owner |
| `admin`, `super_admin` | Cakupan sesuai permission dan kebijakan organisasi | Administrasi dan pengelolaan sesuai permission; akses lebih luas tidak mengubah cakupan owner di sisi owner |

Dasar implementasi yang telah diverifikasi: `TerritoryScopeService` membatasi owner ke kebun dengan relasi `garden_owners` aktif, petani tenaga kerja ke penugasan, pemerintah desa ke desanya, serta role admin tertentu ke seluruh wilayah. Matriks permission saat ini memberi `gardens.manage` kepada `petani`, `admin`, dan `super_admin`; implementasi harus tetap memeriksa izin dan scope server pada setiap operasi.

## 4. Alur Produk

### 4.1 Registrasi akun owner

`Pilih peran Pemilik Kebun → isi data akun wajib → buat akun → masuk ke dashboard`.

Form registrasi akun tidak meminta desa atau blok. Registrasi akun berhasil secara terpisah dari pembuatan kebun. Sesudah masuk, dashboard menunjukkan keadaan awal **Belum ada kebun terdaftar** dan satu tindakan utama **Daftarkan kebun**. Jangan menyatakan kebun telah terdaftar sebelum data kebun berhasil disimpan.

### 4.2 Daftarkan kebun melalui dashboard

`Dashboard → Daftarkan kebun → pilih desa → pilih blok pada desa → isi nama kebun dan field wajib yang didukung → simpan → konfirmasi berhasil → buka detail kebun`.

Desa dan blok dipilih di dashboard dalam urutan hierarki. Blok hanya menampilkan pilihan dari desa terpilih. Untuk pemilik yang membuat kebun baru, relasi kepemilikan ke akun owner mengikuti kemampuan backend dan hanya dibuat sesuai kebijakan produk. Kebun tidak boleh disimpan sebelum memiliki blok valid karena kontrak/model aktual saat ini mensyaratkan `block_id`.

### 4.3 Cari dan lihat daftar/detail

`Kebun Saya → cari/filter → pilih hasil → detail kebun`.

Daftar menampilkan informasi inti dan ringkasan pohon. Detail kebun menampilkan informasi lengkap serta ringkasan pohon menurut umur, status, dan varietas. Informasi yang tidak tersedia atau belum tercatat ditampilkan sebagai **Belum tersedia**, bukan ditebak.

### 4.4 Ubah dan hapus kebun

- Ubah hanya data yang tersedia untuk diedit dan diizinkan. Simpan perubahan dengan umpan balik jelas; kegagalan mempertahankan isian.
- Hapus menggunakan soft delete sesuai pola data saat ini. Jelaskan akibatnya sebelum konfirmasi.
- Sistem saat ini menolak penghapusan kebun yang masih memiliki pohon terdaftar. UI menjelaskan alasan dan memberi tautan ke daftar pohon bila tersedia; jangan menghapus pohon secara otomatis atau menawarkan bypass.
- Jika pengguna bukan pemilik/role/permission yang berwenang, tindakan tulis tidak ditampilkan dan server tetap menolak akses langsung.
- Data pohon dapat dikelola dari daftar pohon pada detail kebun sesuai permission. Sistem saat ini menolak penghapusan pohon yang memiliki riwayat pengukuran, aktivitas, atau panen; UI mengarahkan pengguna untuk mengubah status pohon.

## 5. Kebutuhan Fungsional

| ID | Kebutuhan |
|---|---|
| `FR-GW-01` | Form registrasi owner tidak meminta input desa atau blok. Akun owner dibuat tanpa mencatat kebun sampai lokasi kebun dilengkapi melalui dashboard. |
| `FR-GW-02` | Dashboard menampilkan keadaan kosong dan CTA **Daftarkan kebun** jika owner belum memiliki kebun yang dapat diakses. |
| `FR-GW-03` | Pendaftaran kebun pada dashboard meminta desa, blok dalam desa tersebut, dan nama kebun. Field lain mengikuti implementasi yang disetujui; jangan menambah field wajib tanpa keputusan produk. |
| `FR-GW-04` | Daftar/detail memuat nama kebun, luas (hektare), blok, desa, owner aktif, dan ringkasan data pohon. |
| `FR-GW-05` | Ringkasan pohon mencakup umur, jumlah total, jumlah aktif/nonaktif, dan varietas. Rincian tiap pohon tersedia melalui detail atau daftar pohon terkait. |
| `FR-GW-06` | Umur pohon dihitung dari tanggal tanam (`planted_at`) atau umur tanam yang tercatat (`planting_age_months`); jika keduanya tidak tersedia, UI menunjukkan umur belum tersedia. |
| `FR-GW-07` | Status aktif berarti `active`; status nonaktif adalah status pohon lain yang dikenal sistem. Detail dapat menunjukkan label setiap status supaya kondisi seperti `sick`, `monitoring`, `dead`, dan `removed` tidak disamarkan menjadi satu kondisi yang sama. |
| `FR-GW-08` | Varietas ditampilkan sebagai nama varietas terkait pada pohon, diringkas pada daftar dan dirinci pada halaman detail. Data null/unknown diberi label yang jelas. |
| `FR-GW-09` | Owner hanya dapat melihat kebun yang memiliki relasi kepemilikan aktif dengan owner profile terkait. Jika dua atau lebih owner aktif berelasi pada kebun yang sama, kebun itu dapat terlihat bagi masing-masing owner sesuai scope akun. |
| `FR-GW-10` | Pencarian daftar kebun tersedia pada web dan mobile, memiliki label yang jelas, mendukung nama kebun, dan memberi hasil/empty state/error state yang dapat dipahami. Pencarian berdasarkan lokasi/pemilik dapat ditambahkan bila didukung kontrak layanan. |
| `FR-GW-11` | Daftar kebun mendukung pagination/daftar bertahap agar hasil besar tidak membuat layar padat atau lambat. Pencarian/filter mengembalikan pengguna ke halaman hasil pertama. |
| `FR-GW-12` | Pengguna berizin dapat membuka detail dan mengubah atau menghapus kebun sesuai permission dan dependency guard. Tambah kebun tersedia bagi pengguna berizin. |
| `FR-GW-13` | UI menampilkan jumlah dan status pohon yang konsisten dengan data sumber; tidak menghitung data di luar scope user. |
| `FR-GW-14` | Setiap penolakan akses, konflik, validasi, dan ketergantungan penghapusan menjelaskan langkah lanjut tanpa membocorkan data kebun yang tidak berhak dilihat. |
| `FR-GW-15` | Dari detail kebun, pengguna berizin dapat membuka daftar pohon dan menambah, mengubah, atau menghapus pohon sesuai permission pohon dan dependency guard historis. Pohon yang memiliki riwayat tidak dihapus; pengguna diarahkan untuk mengubah statusnya. |

## 6. Kebutuhan Data untuk Tampilan

Daftar kolom yang diminta dan sumber data yang sudah diketahui:

| Informasi | Sumber/aturan |
|---|---|
| Luas kebun | `gardens.area_hectares`; boleh kosong |
| Nama kebun | `gardens.name` |
| Blok dan desa | Relasi kebun ke `blocks` lalu `villages` |
| Pemilik | Relasi `garden_owners` dengan owner dan tanggal aktif |
| Jumlah pohon | Hitungan pohon pada kebun |
| Umur pohon | `planted_at` atau `planting_age_months`; hitung per pohon dan rangkum hanya dengan label rentang yang jelas |
| Pohon aktif/nonaktif | Jumlah menurut `trees.status`; tampilkan rincian status pada detail |
| Varietas | Relasi `trees.variety_id` ke katalog varietas; daftar varietas yang terkait pada pohon kebun |

Kolom tabel desktop dapat menampilkan ringkasan singkat. Pada mobile, tampilkan kartu ringkas dengan nama kebun, desa/blok, luas, total pohon, status aktif/nonaktif, serta tautan **Lihat detail**. Umur dan varietas per pohon ditampilkan di halaman detail/daftar pohon agar kartu tidak berubah menjadi form/tabel yang terlalu padat.

## 7. Kebutuhan Nonfungsional

- Server wajib menerapkan autentikasi, RBAC, organisasi, dan territorial scoping pada list, detail, create, update, dan delete.
- Pencarian tidak boleh memperluas cakupan akses; paginasi dan hasil pencarian hanya mencakup data yang dapat diakses pengguna.
- Form dan daftar harus berfungsi pada lebar layar ponsel dan desktop, mendukung keyboard, pembaca layar, dan dark mode sesuai Design Spec.
- Tidak ada aksi hapus tanpa penjelasan dan konfirmasi; UI memberi alternatif aman saat data punya dependensi.
- Respons pencarian tidak memuat semua record sekaligus. Penggunaan target performa PRD dasar tetap perlu dibuktikan dengan pengujian pada dataset/beban yang disepakati.

## 8. Dampak dan Ketergantungan Implementasi

Kondisi implementasi yang telah diverifikasi menunjukkan `RegisterRequest` owner saat ini mewajibkan `garden` dan mengharuskan village atau block (ID yang ada atau pembuatan baru); transaksi registrasi membuat account, owner profile, wilayah, dan garden sekaligus. Tabel `gardens.block_id` wajib dan `GardenRequest` create juga mewajibkan `block_id`. Karena itu, perubahan alur registrasi ke account-first/dashboard-location **memerlukan perubahan backend/API** agar akun dapat dibuat tanpa kebun dan agar pembuatan kebun di dashboard tetap memasang hubungan owner dengan benar. Jangan menyimpan kebun tanpa blok atau memperlakukan akun tanpa kebun sebagai transaksi sukses pendaftaran kebun.

Data luas, umur, status, varietas, relasi owner, serta garden list/detail telah memiliki dasar pada schema/model/resource, tetapi format agregasi yang diminta belum seluruhnya disediakan pada resource garden. Implementasi list/detail memerlukan kontrak agregasi yang backward-compatible atau endpoint detail yang sesuai. Perubahan permission/scope atau bentuk payload harus melalui Impact Analysis, security review, dan persetujuan sebelum implementasi sesuai governance.

## 9. Kriteria Penerimaan

- [ ] Registrasi owner dapat diselesaikan tanpa memilih desa atau blok.
- [ ] Setelah login, owner tanpa kebun melihat CTA untuk mendaftarkan kebun melalui dashboard.
- [ ] Kebun baru tidak tersimpan sebelum desa dan blok valid dipilih pada dashboard.
- [ ] Blok yang tersedia sesuai dengan desa yang dipilih.
- [ ] Daftar menampilkan nama kebun, luas, desa, blok, owner, jumlah pohon dan ringkasan aktif/nonaktif.
- [ ] Detail memungkinkan pengguna meninjau umur dan varietas pohon per pohon serta status yang tersedia.
- [ ] Umur yang tidak diketahui dan data kebun yang kosong diberi label, bukan angka/nilai rekaan.
- [ ] Owner A tidak dapat memperoleh daftar/detail/mengubah/menghapus kebun owner B bila tidak memiliki relasi kepemilikan aktif ke kebun tersebut.
- [ ] Dua owner yang sama-sama tercatat aktif pada satu kebun dapat melihat kebun itu sesuai izin masing-masing.
- [ ] Search dan filter tidak mengembalikan data di luar scope dan dapat digunakan pada viewport mobile dan desktop.
- [ ] Ubah/hapus/add mengikuti permission server; penghapusan kebun dengan pohon terdaftar ditolak dengan penjelasan yang berguna.
- [ ] Kegagalan memuat, menyimpan, mengubah, atau menghapus memberikan status yang jelas tanpa kehilangan input atau membocorkan data.

## 10. Hal yang Perlu Dipastikan Sebelum Implementasi

1. Apakah semua akun owner dapat langsung aktif, atau ada proses persetujuan/aktivasi? PRD dasar masih menandai akses login khusus owner sebagai perlu konfirmasi.
2. Apakah daftar `Kebun Saya` menampilkan owner aktif saja atau histori owner juga? Usulan awal: owner aktif pada daftar, histori pada detail bila diizinkan.
3. Apakah pencarian lintas nama kebun, desa, blok, dan owner akan didukung oleh endpoint yang sama?
4. Apakah semua kategori status pohon yang terverifikasi tetap dipakai, dan apakah pengelompokan nonaktif = semua status selain `active` disetujui?
5. Ketika owner menghapus kebun tanpa pohon, apakah soft delete yang ada sudah sesuai kebijakan produk?
