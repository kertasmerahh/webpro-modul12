<img width="388" height="817" alt="image" src="https://github.com/user-attachments/assets/e1379d90-e8e4-4b97-b31b-70e027367e15" /># Remen Ramen — Katalog Menu, Pemesanan Meja & Kitchen Hub

Aplikasi web fullstack untuk kedai **Remen Ramen (Sragen, Jawa Tengah)** yang dibangun menggunakan **React + Vite + Bootstrap 5** pada sisi frontend dan **NestJS + Prisma** pada sisi backend.

Repositori ini merupakan pengerjaan **Tugas Bab 12 — Testing + Optimisasi Performa**, yang berfokus pada:
1. Ekstraksi dan pengujian unit (*unit testing*) fungsi JavaScript murni menggunakan **Vitest** dengan pola **Arrange–Act–Assert**.
2. Audit performa menggunakan **Lighthouse** sebelum dan sesudah optimisasi serta penerapan 4 optimisasi performa frontend.

---

## Struktur Proyek

```text
remen-ramen-pekan12/
├── docs/
│   └── screenshots/         # Tempat menyimpan lampiran screenshot tugas
├── remen-ramen-frontend/    # Frontend React + Vite + Vitest
└── remen-ramen-backend/     # Backend NestJS + Prisma
```

---

## 1. Fungsi JavaScript Murni & Kontrak Fungsi

Ketiga fungsi murni diekstraksi ke [`remen-ramen-frontend/src/utils/orderUtils.js`](remen-ramen-frontend/src/utils/orderUtils.js) sehingga terpisah dari komponen UI dan dapat diuji secara deterministik:

### a. `hitungTotalPesanan({ varianRamen, jumlahPorsi, daftarSnack, pilihanMinuman, suhuMinuman })`
- **Yang seharusnya terjadi:**
  - Menghitung subtotal ramen (`Rp 15.000 × jumlahPorsi`) apabila `varianRamen` tidak kosong dan `jumlahPorsi > 0`.
  - Menambahkan `Rp 7.000` untuk setiap item string valid di `daftarSnack`.
  - Menambahkan harga minuman berdasarkan kode harga pada label (`3K` = Rp 3.000, `4K` = Rp 4.000, `5K` = Rp 5.000) selama bukan `'Tanpa Minuman'`.
  - Mengembalikan objek `{ totalHarga, rincianItem }`.
- **Yang tidak seharusnya terjadi:**
  - Tidak boleh menghasilkan `NaN` atau `totalHarga` bernilai negatif meskipun `jumlahPorsi` bernilai `0`, negatif, atau string tidak valid.
  - Tidak boleh melempar *exception* jika `daftarSnack` bukan array atau parameter tidak lengkap.

### b. `validasiFormPesanan({ namaPemesan, nomorMeja, varianRamen, jumlahPorsi })`
- **Yang seharusnya terjadi:**
  - Mengembalikan array kosong `[]` jika seluruh input valid (`namaPemesan` tidak kosong, `nomorMeja` bilangan bulat `1–25`, `varianRamen` dipilih, dan `jumlahPorsi >= 1`).
  - Mengembalikan daftar pesan error spesifik untuk setiap field yang tidak memenuhi aturan.
- **Yang tidak seharusnya terjadi:**
  - Tidak boleh meloloskan nomor meja `< 1`, `> 25`, bilangan desimal, atau string non-angka.
  - Tidak boleh meloloskan input nama/varian yang hanya berisi spasi kosong (*whitespace*).

### c. `filterMenu(daftarMenu, keyword, kategori)`
- **Yang seharusnya terjadi:**
  - Menyaring `daftarMenu` berdasarkan `keyword` (*case-insensitive*, mengabaikan spasi di awal/akhir) pada field `nama`, `kategori`, atau `kode`, serta berdasarkan `kategori` jika bukan `'Semua'`.
  - Mengembalikan array baru tanpa memutasi `daftarMenu` asli.
- **Yang tidak seharusnya terjadi:**
  - Tidak boleh memutasi array input `daftarMenu`.
  - Tidak boleh melempar *error* atau mengembalikan `null`/`undefined` jika `daftarMenu` bukan array (harus mengembalikan `[]`).

---

## 2. Unit Testing (Vitest)

Unit test ditulis di [`remen-ramen-frontend/src/utils/orderUtils.test.js`](remen-ramen-frontend/src/utils/orderUtils.test.js) dengan total **12 test cases** (4 test case per fungsi) mengikuti pola **Arrange – Act – Assert**, mencakup *happy path*, *edge case*, dan *invalid input*.

### Cara Menjalankan Test

```bash
cd remen-ramen-frontend
npm test
```

Ringkasan hasil eksekusi terakhir (`vitest run`):
- **Test Files:** `1 passed (1)` (`src/utils/orderUtils.test.js`)
- **Tests:** `12 passed (12)` — seluruh test lulus hijau.

---

## 3. Audit Performa Lighthouse (Sebelum vs Sesudah)

Audit dijalankan terhadap hasil build produksi (`npm run build` + `vite preview`) pada `http://localhost:4173`.

### Rekomendasi Teratas Audit Awal (Sebelum Optimisasi)
1. **Improve image delivery (`image-delivery-insight`)** — estimasi penghematan **471 KiB** (Mobile) / **521 KiB** (Desktop), terutama dari gambar buku menu `Menu_RemenRamen.png` (`433.7 KB`, `1655×2340`) dan logo `Logo_RemenRamen.jpg` (`52.9 KB`, `1000×1000`).
2. **Render-blocking requests (`render-blocking-insight`)** — estimasi penghematan **180 ms** pada Mobile akibat resource eksternal/script tanpa `defer` dan `preconnect`.
3. **Image elements do not have explicit `width` and `height` (`unsized-images`)** — elemen `<img>` belum memiliki atribut dimensi eksplisit sehingga berisiko memicu *layout shift*.

### Perbandingan Metrik Sebelum vs Sesudah

| Mode | Metrik | Sebelum | Sesudah | Perubahan |
| --- | --- | --- | --- | --- |
| **Mobile** | Performance Score | **92** | **95** | **+3 poin** |
| **Mobile** | First Contentful Paint (FCP) | 1.8 s | 1.7 s | -0.1 s |
| **Mobile** | Largest Contentful Paint (LCP) | 3.1 s | 2.6 s | **-0.5 s** |
| **Mobile** | Total Blocking Time (TBT) | 0 ms | 0 ms | Stabil |
| **Mobile** | Speed Index | 1.8 s | 1.7 s | -0.1 s |
| **Mobile** | Image Delivery Savings | 471 KiB | 63 KiB | **-408 KiB** |
| **Desktop** | Performance Score | 100 | 99 | ~Stabil |
| **Desktop** | First Contentful Paint (FCP) | 0.6 s | 0.4 s | -0.2 s |
| **Desktop** | Largest Contentful Paint (LCP) | 0.7 s | 0.6 s | -0.1 s |
| **Desktop** | Speed Index | 0.6 s | 0.4 s | -0.2 s |
| **Desktop** | Image Delivery Savings | 521 KiB | 85 KiB | **-436 KiB** |

---

## 4. Optimisasi yang Diterapkan & Penjelasan Dampaknya

1. **Optimisasi Gambar & Resource (`public/assets/images/`, `Header.jsx`, `KartuMenu.jsx`, `App.jsx`, `index.html`)**
   - Mengonversi dan mengubah ukuran 5 aset gambar ke format **WebP** sesuai ukuran tampilan (total aset gambar turun **73.9%** dari **607.4 KB** menjadi **158.5 KB**, termasuk `Menu_RemenRamen.png` 433.7 KB → `Menu_RemenRamen.webp` 58.5 KB dan `Logo_RemenRamen.jpg` 52.9 KB → `Logo_RemenRamen.webp` 5.3 KB).
   - Menambahkan `width`, `height`, `decoding="async"`, `loading="lazy"` pada gambar di bawah *fold* (`KartuMenu` & Buku Menu), serta `fetchPriority="high"` pada logo hero.
   - Menambahkan `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />` dan atribut `defer` pada script Bootstrap JS di `index.html`.
   - **Dampak:** Mengurangi ukuran transfer jaringan secara drastis sehingga LCP Mobile membaik dari `3.1 s` menjadi `2.6 s` dan skor Performance Mobile naik dari `92` menjadi `95`.

2. **Debouncing pada Input Pencarian (`src/hooks/useDebounce.js`, `DaftarMenu.jsx`)**
   - Menambahkan custom hook `useDebounce(value, 300)` serta input pencarian & filter kategori pada tabel menu.
   - **Dampak:** Fungsi `filterMenu` hanya dijalankan 300 ms setelah pengguna berhenti mengetik, bukan setiap kali tombol ditekan, sehingga mengurangi kerja CPU pada *main thread*.

3. **Menghindari Render Ulang Berlebihan di React (`KartuMenu.jsx`, `DaftarMenu.jsx`, `App.jsx`)**
   - Membungkus `KartuMenu` dengan `React.memo`, menggunakan `useMemo` untuk `menuUnggulan` dan `menuTerfilter` di `DaftarMenu.jsx`, serta `useCallback` pada seluruh handler state di `App.jsx`.
   - **Dampak:** Komponen kartu menu dan fungsi handler menjaga referensi yang stabil sehingga perubahan state pada komponen induk atau input pencarian tidak memicu render ulang komponen kartu yang tidak berubah.

4. **Load More / Pagination pada Daftar Menu (`DaftarMenu.jsx`)**
   - Membatasi tampilan awal tabel daftar menu menjadi **5 item** (`ITEMS_PER_PAGE = 5`) dengan tombol **"Tampilkan Lebih Banyak"** dan **"Ringkas Daftar"**.
   - **Dampak:** Mengurangi jumlah node DOM yang dirender sekaligus saat halaman pertama kali dibuka maupun saat daftar menu bertambah panjang.

---

## 5. Screenshot Dokumentasi

Simpan lampiran screenshot hasil pengujian dan tampilan aplikasi pada folder `docs/screenshots/`:
- hasil unit test
  <img width="940" height="556" alt="image" src="https://github.com/user-attachments/assets/ef9b76be-7f32-4b6c-adb2-9a009069f75e" />
  
- skor performa sebelum
  <img width="341" height="514" alt="image" src="https://github.com/user-attachments/assets/217f5e89-6c81-4a25-8e38-36e28f3da4e2" />

- skor performa sesudah
<img width="358" height="513" alt="image" src="https://github.com/user-attachments/assets/fa7f13f8-bbdf-44c7-ae01-36f06a5f030a" />

- tampilan desktop
<img width="478" height="289" alt="image" src="https://github.com/user-attachments/assets/2528bb71-df81-4fb4-8f3b-10683ec61f7c" />

- tampilan mobile
  <img width="388" height="817" alt="image" src="https://github.com/user-attachments/assets/77f035e6-b418-4e4d-a2d9-99329aa4be7f" />

  
