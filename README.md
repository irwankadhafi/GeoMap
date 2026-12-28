# CSV Sales Map — Peta Penjualan Indonesia



https://github.com/user-attachments/assets/d95313f4-ad21-451b-b578-7322d72ccbc7



Aplikasi dashboard peta berbasis **HTML, CSS, dan JavaScript** untuk menampilkan visualisasi penjualan per kota di Indonesia. Data dibaca langsung dari file CSV tanpa backend atau database.

## Deskripsi

Pengguna dapat melihat sebaran penjualan pada peta, memfilter data berdasarkan propinsi, kota, dan category, memilih ukuran visualisasi (GMV, Total Order, atau Qty), serta melihat ringkasan, peringkat, dan detail data.

Dataset contoh `data_penjualan.csv` berisi 352 baris (44 kota, 34 propinsi, 8 category) dan dimuat otomatis saat aplikasi dibuka melalui local web server.

## Kebutuhan

- Browser modern (Chrome, Edge, Firefox, atau Safari) yang mendukung WebGL.
- VS Code dengan ekstensi Live Server, atau local web server sejenis.
- Koneksi internet untuk memuat library dari CDN dan peta dari OpenFreeMap.

Tidak diperlukan database maupun API key.

## Struktur Project

| File | Fungsi |
|---|---|
| `index.html` | Struktur halaman, komponen antarmuka, dan styling (CSS). |
| `app.js` | Membaca CSV, filter, peta, ringkasan, grafik, dan tabel. |
| `data_penjualan.csv` | Dataset contoh yang dimuat otomatis. |

## Cara Menjalankan

1. Simpan ketiga file dalam satu folder, misalnya `peta-penjualan`.
2. Buka folder tersebut di Visual Studio Code.
3. Pastikan ekstensi **Live Server** sudah terpasang.
4. Klik kanan `index.html`, lalu pilih **Open with Live Server**.
5. Browser akan membuka aplikasi dan memuat dataset contoh secara otomatis.

Alternatif dengan Python: jalankan `python -m http.server 8000` di folder project, lalu buka `http://localhost:8000`.

**Catatan:** Jika `index.html` dibuka langsung (`file://`), browser dapat memblokir pembacaan CSV. Aplikasi akan menampilkan tombol untuk memilih file CSV secara manual.

## Fitur Aplikasi

- Peta gelembung per kota dengan tooltip dan popup detail.
- Lima kota teratas ditandai warna oranye.
- Filter berdasarkan propinsi, kota, dan category.
- Pilihan ukuran visualisasi: GMV, Total Order, atau Qty.
- Ringkasan total order, qty, GMV, dan jumlah kota.
- Grafik 10 kota teratas dan penjualan per category.
- Tabel detail yang dapat diurutkan dengan klik judul kolom.
- Memilih file CSV secara manual jika pemuatan otomatis gagal.

## Format Dataset CSV

| Kolom | Keterangan |
|---|---|
| `propinsi` | Nama propinsi. |
| `kota` | Nama kota atau kabupaten. |
| `category` | Kategori produk. |
| `total_order` | Jumlah order (angka). |
| `qty` | Jumlah barang terjual (angka). |
| `gmv` | Nilai penjualan kotor dalam Rupiah (angka polos). |
| `latitude` | Garis lintang lokasi kota. |
| `longitude` | Garis bujur lokasi kota. |

Contoh:

```csv
propinsi,kota,category,total_order,qty,gmv,latitude,longitude
Banten,Tangerang Selatan,Elektronik,120,250,212500000,-6.289,106.718
```

Jangan gunakan "Rp" atau pemisah ribuan pada kolom angka. Nama kota harus unik karena data digabungkan berdasarkan nama kota.

<img width="1896" height="946" alt="geomap" src="https://github.com/user-attachments/assets/9a52b533-4657-4479-896e-7efd773a6347" />


## Logika Visualisasi

1. Aplikasi mengambil dataset menggunakan `fetch()` dan memprosesnya dengan PapaParse.
2. Filter propinsi, kota, dan category diterapkan pada dataset.
3. Data dijumlahkan per kota dan per category.
4. Setiap kota ditampilkan sebagai lingkaran di peta dengan radius `5 + 25 * Math.sqrt(nilai / nilaiTertinggi)`.
5. Ringkasan, grafik, dan tabel diperbarui mengikuti filter.

## Library yang Digunakan

| Library | Versi | Fungsi |
|---|---|---|
| Leaflet | 1.9.4 | Peta interaktif dan gelembung. |
| MapLibre GL JS | 5.24.0 | Merender peta dasar. |
| maplibre-gl-leaflet | 0.1.4 | Menghubungkan MapLibre dengan Leaflet. |
| PapaParse | 5.4.1 | Membaca file CSV. |

Peta dasar: OpenFreeMap © OpenMapTiles, data © OpenStreetMap.

## Catatan Data

Seluruh angka pada dataset contoh adalah **data fiktif** untuk keperluan demonstrasi, bukan data penjualan sebenarnya. Koordinat merupakan perkiraan titik kota.

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Dataset tidak muncul | Gunakan Live Server dan pastikan CSV berada satu folder dengan `index.html`. |
| Peta dasar kosong | Periksa koneksi internet dan pastikan WebGL aktif. |
| Kota tidak tampil di peta | Periksa kolom `latitude` dan `longitude` (gunakan titik desimal). |
| Angka total tidak sesuai | Pastikan kolom angka tidak berisi teks atau pemisah ribuan. |

## Pengembangan

- Ubah tampilan pada bagian `<style>` di `index.html`.
- Ubah filter, peta, dan perhitungan pada `app.js`.
- Ganti atau tambah data pada `data_penjualan.csv`.
