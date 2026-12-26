# Rute Pengiriman Terpendek: Brute Force Iteratif vs Rekursif

Tugas Besar **Analisis Kompleksitas Algoritma** (Semester Ganjil 2026/2027).

**Anggota kelompok:** (isi nama + NIM)

## Deskripsi
Aplikasi web yang mencari rute pengiriman terpendek dengan menyusun **seluruh kemungkinan urutan**
kunjungan dari 4–10 titik tujuan (depot → semua titik → kembali ke depot), lalu membandingkan
**running time** algoritma iteratif dan rekursif. Data lokasi berasal dari
[Amazon Delivery Dataset](https://www.kaggle.com/datasets/sujalsuthar/amazon-delivery-dataset)
(kolom `Store_Latitude`, `Store_Longitude`, `Drop_Latitude`, `Drop_Longitude`). Jarak antar titik
dihitung dengan rumus haversine (km).

## Cara menjalankan
1. Download/clone repo ini.
2. Buka `index.html` di browser (klik dua kali). Tidak perlu install apa pun dan tidak perlu internet.
3. (Opsional) Unggah `amazon_delivery.csv` dari Kaggle lewat tombol **Dataset**.
   Tanpa CSV, aplikasi memakai 12 titik contoh sintetis di sekitar Bengaluru.
4. Pilih algoritma, tentukan ukuran input maksimum (n = 4–10), klik **Jalankan**.

Versi online lewat GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Fitur (sesuai Application Requirement)
1. Antar muka utama
2. Pilihan algoritma: iteratif, rekursif, atau keduanya
3. Input size dapat ditentukan pengguna (n = 4–10; mode benchmark atau n tunggal)
4. Tabel perbandingan running time iteratif vs rekursif (beserta jarak terpendek)
5. Grafik running time (ada opsi skala logaritmik)

## Struktur proyek
```
index.html          halaman utama
css/style.css       tampilan
js/algorithms.js    logika algoritma: haversine, matriks jarak, solveIterative, solveRecursive
js/dataset.js       data contoh sintetis + parser CSV Amazon Delivery Dataset
js/benchmark.js     pengukuran running time (median, 5x ulang untuk n <= 7)
js/ui.js            kontrol, tabel, grafik canvas
test/test.js        tes otomatis algoritma dan parser (Node.js)
```
Urutan `<script>` di `index.html` penting: algorithms → dataset → benchmark → ui.

## Algoritma
- **Iteratif:** algoritma Heap versi non-rekursif (array counter + satu loop `while`).
- **Rekursif:** backtracking dengan swap; `go(k)` menukar elemen ke-k dengan elemen ke-j lalu memanggil `go(k+1)`.
- Keduanya mengevaluasi tepat **n!** permutasi dan menghitung total jarak tiap permutasi dalam O(n).

## Kompleksitas
| | Waktu | Ruang tambahan |
|---|---|---|
| Iteratif (Heap) | Θ(n · n!) | O(n) |
| Rekursif (swap) | Θ(n · n!) | O(n) (kedalaman stack n) |

Kelas kompleksitas keduanya sama; perbedaan yang terukur hanya pada faktor konstanta
(overhead pemanggilan fungsi pada versi rekursif).

## Menjalankan tes
```
node test/test.js
```
Tes memeriksa: jumlah permutasi yang dievaluasi = n!, jarak iteratif = rekursif, hasil sama dengan
pembanding brute force independen (n ≤ 7), dan parser CSV (baris koordinat 0 dibuang).

## Catatan
- n = 10 berarti 3.628.800 permutasi; bisa beberapa detik, terutama di HP.
- Hasil running time bergantung pada perangkat dan browser; isi hasil pengujian kelompok di laporan.

## Referensi
- Amazon Delivery Dataset (Kaggle): https://www.kaggle.com/datasets/sujalsuthar/amazon-delivery-dataset
- Heap, B. R. (1963). Permutations by interchanges. *The Computer Journal*, 6(3).
- Levitin, A. *Introduction to the Design and Analysis of Algorithms*.
