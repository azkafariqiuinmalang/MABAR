# PRD.md — Product Requirements Document (MABAR)

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Nama Produk** | **MABAR** (*Monitoring Awal Bahaya Aktivitas Repetitif*) |
| **Subjudul** | Platform Web Skrining Dini Risiko *Carpal Tunnel Syndrome* (CTS) Berbasis *Artificial Neural Network* untuk Gamer Indonesia |
| **Versi Dokumen** | v1.0 (MVP — Tugas Implementasi Mata Kuliah Kecerdasan Buatan) |
| **Platform & Stack** | Aplikasi Web Berbasis **Python (Flask)** + **TensorFlow/Keras** + **Scikit-learn** + **Tailwind CSS & Chart.js** |
| **Target Utama** | Gamer mobile & PC (kasual, kompetitif, dan calon *pro player*) di Indonesia |
| **Dokumen Terkait** | `DESIGN.md`, `ARCHITECTURE.md`, `DATA_CONTRACT.md`, `GUIDE_AGENT.md` |

---

## 1. Latar Belakang & Pernyataan Masalah

Aktivitas bermain game dengan durasi panjang dan gerakan tangan berulang—baik menggenggam ponsel secara intensif maupun menggunakan *mouse* dan *keyboard*—meningkatkan tekanan mekanis pada saraf medianus di pergelangan tangan. Kondisi ini membuat gamer rentan mengalami **Carpal Tunnel Syndrome (CTS)**.

Di lapangan, sebagian besar gamer baru menyadari gejala CTS (seperti kesemutan di jari, nyeri malam hari, atau genggaman melemah) ketika kondisinya sudah mengganggu performa bermain dan aktivitas harian. Di sisi lain, pemeriksaan klinis seperti EMG atau USG membutuhkan biaya dan akses rumah sakit, sedangkan instrumen skrining mandiri yang singkat, mudah dipahami, dan relevan dengan kebiasaan gaming di Indonesia masih terbatas.

**MABAR** hadir sebagai aplikasi web skrining dini berbasis **Artificial Neural Network (ANN)** yang memungkinkan gamer memeriksa estimasi tingkat risiko CTS mereka dalam waktu kurang dari satu menit menggunakan 8 parameter kebiasaan bermain dan keluhan fisik mandiri.

> **Batasan Etika & Medis:** MABAR dirancang sebagai **alat skrining dini dan edukasi preventif**, bukan alat diagnosis medis pengganti dokter, fisioterapis, atau pemeriksaan penunjang klinis.

---

## 2. Tujuan Produk & Indikator Keberhasilan

* **Akses skrining dini yang cepat:** Pengguna dapat mengisi seluruh formulir 8 fitur dan menerima estimasi tingkat risiko CTS dalam waktu di bawah 60 detik.
* **Integrasi model ANN secara langsung di Python:** Backend Flask memuat langsung artefak model hasil *training* (`models/model_ann_cts_gamer.keras`) dan *scaler* (`models/scaler_cts.pkl`) tanpa menerjemahkan ulang bobot atau memakai logika *if-else* buatan.
* **Hasil yang informatif dan dapat ditindaklanjuti:** Sistem menampilkan kategori risiko utama (**Rendah**, **Sedang**, **Tinggi**), visualisasi distribusi probabilitas *Softmax*, profil beban 8 faktor, serta rekomendasi ergonomi yang sesuai.
* **Kesiapan evaluasi akademik:** Menyediakan transparansi arsitektur jaringan saraf, *preset demo* presentasi, dan tabel *live z-score* untuk mendukung demo di hadapan dosen penguji.

---

## 3. Target Pengguna (*User Personas*)

1. **Gamer Indonesia (Pengguna Utama):** Usia remaja hingga dewasa muda (pemain *mobile* maupun PC) yang bermain rutin dan ingin mengecek apakah kebiasaan serta keluhan di pergelangan tangannya mengarah pada risiko CTS.
2. **Dosen / Penguji Mata Kuliah Kecerdasan Buatan (Pengguna Evaluasi):** Memerlukan bukti implementasi nyata dari model ANN yang telah dilatih, meliputi validasi input, konsistensi *preprocessing* (`StandardScaler`), dan respons inferensi terhadap berbagai skenario profil gamer.

---

## 4. Ruang Lingkup Fitur & Prioritas

### Prioritas Utama — Fitur Inti (*Must Have*)
1. **Halaman 1: Skrining Dini CTS (Beranda Utama):**
   * Formulir interaktif 8 input yang dibagi menjadi 2 grup (*Kebiasaan & Ergonomi* dan *Gejala Fisik & Uji Mandiri*) dengan keterangan skala yang mudah dipahami.
   * Integrasi langsung ke endpoint `POST /api/predict` di backend Python Flask.
   * Panel hasil prediksi berupa **Kartu Hero** kategori risiko utama, **Donut Chart** probabilitas 3 kelas (*Softmax*), **Rounded Bar Chart** profil beban 8 faktor, daftar rekomendasi ergonomi, serta *disclaimer* medis.

### Fitur Pendukung — Penguat Akurasi Input & Edukasi (*Should Have*)
2. **Halaman 2: Riwayat Skrining Sesi:**
   * Menyimpan hasil pengecekan sementara di browser (`localStorage`) lengkap dengan 4 kartu ringkasan berpita warna (*Total Skrining*, *Rendah*, *Sedang*, *Tinggi*), pencarian, *filter chips*, tabel riwayat, dan tombol **Export CSV** (`POST /api/export-csv`).
3. **Halaman 3: Panduan Tes Phalen 60 Detik & Peregangan:**
   * *Timer* hitung mundur interaktif 60 detik untuk memandu pengguna melakukan **Tes Phalen mandiri** sebelum mengisi fitur ke-8, lengkap dengan tombol pintas untuk langsung menerapkan hasil (**Negatif/Positif**) ke form skrining.
   * Panduan 4 gerakan peregangan aman (*Prayer Stretch*, *Wrist Flexor Stretch*, *Tendon Gliding*, dan *Aturan Jeda 60 Menit*).

### Fitur Nilai Tambah Presentasi (*Could Have*)
4. **Preset Skenario Demo Cepat:**
   * 3 profil otomatis (*Gamer Santai*, *Gamer Rutin*, *Pro/Hardcore*) di halaman utama untuk mempercepat pengujian dan perbandingan saat presentasi.
5. **Halaman 4: Arsitektur & Transparansi Model ANN:**
   * Menampilkan 4 metrik evaluasi utama (`286 record` bersih, akurasi uji `77,59%`, Macro F1 `77,28%`), diagram blok arsitektur (`8 → 16 → Dropout 20% → 8 → 3`), dan tabel *Live StandardScaler (z-score)* dari input terakhir.

### Di Luar Ruang Lingkup v1.0 (*Won't Have*)
* Sistem autentikasi akun (*login/register*) dan penyimpanan rekam medis permanen di *database cloud*.
* Diagnosis penyakit lain di luar skrining risiko CTS.
* Integrasi perangkat keras medis atau kamera pelacak postur tangan.

---

## 5. Alur Pengguna (*User Flow*)

1. Pengguna membuka beranda **MABAR** → langsung diarahkan ke **Halaman 1: Skrining Dini CTS**.
2. Pengguna mengisi 8 parameter input (atau memilih salah satu *Preset Demo*). Jika belum mengetahui hasil Tes Phalen, pengguna dapat mengklik tautan cepat ke **Timer 60 Detik** di Halaman 3 lalu kembali membawa hasilnya.
3. Pengguna menekan tombol **"Analisis Risiko CTS"**.
4. Backend Python Flask memvalidasi ke-8 input sesuai `DATA_CONTRACT.md`, menormalisasinya dengan `scaler_cts.pkl`, lalu menjalankan prediksi pada `model_ann_cts_gamer.keras`.
5. Antarmuka memperbarui Kartu *Hero*, grafik *Donut* probabilitas, grafik batang profil 8 faktor, rekomendasi tindakan, serta mencatat hasil ke **Riwayat Skrining Sesi**.

---

## 6. Spesifikasi Input & Output Ringkas

*(Detail tipe data, batas validasi, urutan indeks mutlak, dan teks rekomendasi lengkap merujuk pada `DATA_CONTRACT.md`.)*

### 6.1 8 Fitur Input
1. `durasi_main_jam_hari` (`0.5 – 12.0` jam)
2. `posisi_pergelangan_menekuk` (Skala `1 – 5`)
3. `frekuensi_jeda_istirahat` (Skala `1 – 5`, bersifat protektif)
4. `nyeri_pergelangan_nprs` (Skala `0 – 10`)
5. `kesemutan_atau_kebas` (Skala `1 – 5`)
6. `gejala_memburuk_malam_hari` (Skala `1 – 5`)
7. `penurunan_kekuatan_genggaman` (Skala `1 – 5`)
8. `tes_phalen_mandiri` (`0` = Negatif, `1` = Positif)

### 6.2 Output Klasifikasi (3 Kelas Softmax)
* **Kelas `0` — Risiko Rendah:** Indikator warna Mint Green; fokus pada mempertahankan kebiasaan jeda dan postur netral.
* **Kelas `1` — Risiko Sedang:** Indikator warna Warm Amber; fokus pada pengurangan sesi maraton, perbaikan ergonomi, dan peregangan rutin.
* **Kelas `2` — Risiko Tinggi:** Indikator warna Coral Red; fokus pada istirahat segera, pertimbangan *wrist splint*, dan anjuran konsultasi dokter/fisioterapis.

---

## 7. Kebutuhan Non-Fungsional

* **Performa Inferensi:** Model dan *scaler* dimuat satu kali saat server Flask menyala (*singleton*), sehingga waktu respons `/api/predict` di bawah 1 detik.
* **Validasi Ganda:** Batas nilai input dijaga di sisi UI (*slider min/max*) sekaligus divalidasi ulang di backend Python untuk menolak nilai di luar rentang dengan status `400 Bad Request`.
* **Responsivitas & Keterbacaan:** Mengikuti *Soft-UI Bento Dashboard* pada `DESIGN.md` — menggunakan *slim icon rail* di desktop dan *bottom navigation bar* di perangkat mobile.
* **Privasi Data:** Tidak mengumpulkan data identitas pribadi (nama, email, atau NIK); riwayat hanya tersimpan lokal di browser pengguna.