# DESIGN.md — Sistem Desain & Cetak Biru UI/UX MABAR

| Atribut | Keterangan |
| :--- | :--- |
| **Produk** | **MABAR** (*Monitoring Awal Bahaya Aktivitas Repetitif*) |
| **Fokus Utama** | Platform Web Skrining Dini Risiko *Carpal Tunnel Syndrome* (CTS) Berbasis ANN untuk Gamer Indonesia |
| **Gaya Visual** | *Modern Soft-UI Bento Dashboard* (bersih, ringan, modern, ramah presentasi & gamer) |
| **Stack Target** | Backend **Python** (`model_ann_cts_gamer.keras` & `scaler_cts.pkl`) — direkomendasikan **Flask + Tailwind CSS + Chart.js** untuk presisi visual 1:1 terhadap referensi |
| **Versi** | v1.0 |

---

## 1. Filosofi & Arah Visual

Referensi desain menampilkan antarmuka *dashboard* modern berbasis **Bento Grid** yang terang, lapang, dan penuh ruang napas (*whitespace*), dibingkai dalam wadah membulat besar dengan kontras kuat dari satu warna aksen utama (**Electric Indigo**) serta elemen status berwarna pastel cerah.

Untuk **MABAR**, karakter tersebut diterjemahkan menjadi konsep **"Clean Health-Tech untuk Gamer"**:
* **Tidak terasa kaku seperti formulir rumah sakit:** Menggunakan kartu membulat (*rounded cards*), ikon garis minimalis, dan visualisasi data interaktif agar gamer betah mengisi skrining.
* **Hierarki hasil yang instan terbaca:** Kategori risiko (**Rendah**, **Sedang**, **Tinggi**) dan probabilitas *Softmax* langsung menonjol di kartu *hero* serta *donut chart* tanpa memaksa pengguna membaca paragraf panjang terlebih dahulu.
* **Siap untuk demo kelas / proyektor:** Dominasi latar putih bersih dan abu-abu lembut (`#F4F6FB`) dengan teks gelap pekat memastikan keterbacaan tinggi di layar proyektor maupun ponsel.

---

## 2. Palet Warna & Design Tokens

Seluruh warna diadaptasi langsung dari referensi gambar agar konsisten antara halaman utama (skrining) dan halaman daftar (riwayat).

### 2.1 Warna Dasar & Permukaan (*Surface*)
| Token | Kode HEX | Penggunaan |
| :--- | :---: | :--- |
| `--bg-canvas` | `#F4F6FB` | Latar belakang utama area kerja *dashboard* |
| `--bg-surface` | `#FFFFFF` | Latar kartu (*card*), *sidebar rail*, dan wadah input |
| `--bg-subtle` | `#F8FAFC` | Latar kolom pencarian, header tabel, dan *track slider* |
| `--bg-backdrop-glow` | `linear-gradient(135deg, #EEF2FF, #DCE7FF)` | Latar luar tipis pada mode layar lebar (opsional) |
| `--border-hairline` | `#E8EDF5` | Garis pemisah tipis pada tabel dan kartu |

### 2.2 Warna Aksen & Aksi Utama (*Brand & CTA*)
| Token | Kode HEX | Penggunaan |
| :--- | :---: | :--- |
| `--brand-primary` | `#4E42F5` | Kartu *hero* utama, batang *bar chart*, penanda aktif *slider*, dan aksen tautan |
| `--brand-primary-hover` | `#3D32D9` | Status *hover* tombol/elemen aksen utama |
| `--brand-soft` | `#ECEBFF` | Latar *chip* filter aktif atau sorotan ringan |
| `--cta-dark` | `#2B2E3B` | Tombol aksi utama gelap (mis. **Analisis Risiko CTS**, **+ Skrining Baru**), *badge* ikon aktif di *sidebar*, dan tombol panah melingkar |
| `--cta-dark-hover` | `#1E202B` | Status *hover* tombol gelap |

### 2.3 Warna Semantik Status Risiko CTS & Pita Kartu (*Top-Cap Ribbons*)
Diadaptasi dari kartu berpita warna dan *status pill* pada layar kedua referensi:

| Status / Peran | Warna Pita Atas (*Top Cap*) | Latar *Pill* (*Soft*) | Teks *Pill* | Penggunaan di MABAR |
| :--- | :---: | :---: | :---: | :--- |
| **Total / Info** | `#7E9AF7` (Periwinkle) | `#EEF2FF` | `#3B5BDB` | Kartu ringkasan Total Skrining / Info Model |
| **Risiko Rendah (0)** | `#5CE08E` (Mint Green) | `#DCFCE7` | `#15803D` | Status aman, segmen *donut chart*, *pill* tabel |
| **Risiko Sedang (1)** | `#FBD865` (Warm Amber) | `#FEF3C7` | `#B45309` | Status waspada, segmen *donut chart*, *pill* tabel |
| **Risiko Tinggi (2)** | `#F49062` (Coral Red) | `#FEE2E2` | `#B91C1C` | Status risiko tinggi, peringatan, segmen *donut chart* |

### 2.4 Warna Tipografi
| Token | Kode HEX | Penggunaan |
| :--- | :---: | :--- |
| `--text-primary` | `#181B29` | Judul halaman, angka KPI besar, label utama |
| `--text-secondary` | `#64748B` | Subjudul, deskripsi singkat, label sumbu grafik |
| `--text-muted` | `#94A3B8` | *Placeholder* pencarian, label keterangan kecil, teks perbandingan |
| `--text-on-brand` | `#FFFFFF` | Teks di atas kartu *hero* `#4E42F5` dan tombol `#2B2E3B` |

---

## 3. Tipografi & Hierarki

Menggunakan huruf *geometric sans-serif* yang bersih dan modern agar serasi dengan gaya referensi:
* **Font Utama:** `Plus Jakarta Sans` (alternatif: `Inter`).
* **Font Angka / Parameter Teknis:** `JetBrains Mono` (hanya untuk nilai z-score `StandardScaler` di halaman transparansi ANN), serta mengaktifkan `font-variant-numeric: tabular-nums` untuk seluruh angka probabilitas, timer, dan tabel.

| Level | Ukuran | Ketebalan | Penggunaan |
| :--- | :---: | :---: | :--- |
| **Greeting / Page Title** | `24px–28px` | `700 (Bold)` | Sapaan utama (*"Halo, Gamer! 👋"* / *"Riwayat Skrining"*) |
| **KPI Hero Number** | `32px–36px` | `800 (ExtraBold)` | Angka keyakinan probabilitas (`84,2%`) atau total skrining |
| **Section / Card Title** | `15px–16px` | `700 (Bold)` | Judul kartu (*Form Skrining*, *Probabilitas Softmax*, *Profil Faktor*) |
| **Body & Pertanyaan Form** | `13px–14px` | `500–600` | Label 8 pertanyaan skrining dan isi rekomendasi |
| **Caption & Badge Pill** | `11px–12px` | `600 (SemiBold)` | Label skala slider, *pill* status, stempel waktu |

---

## 4. Sistem Layout, Grid & Elevasi

### 4.1 Kerangka Aplikasi (*App Shell*)
Mengikuti persis struktur kerangka pada gambar referensi:
1. **Left Slim Icon Rail (`width: 72px` pada desktop):**
   * Latar putih `#FFFFFF` dengan tepi kanan halus.
   * **Atas:** Logo ikonik **MABAR** berbentuk lingkaran bergelombang/nadi minimalis (terinspirasi dari logo bundar di sudut kiri atas referensi).
   * **Tengah:** 4 ikon navigasi utama berbentuk vertikal. Menu aktif ditandai lingkaran gelap `#2B2E3B` dengan ikon putih; menu tidak aktif berwarna abu-abu `#64748B`.
   * **Bawah:** Ikon info/penafian medis atau *reset* sesi.
2. **Top Utility Bar (`height: 64px`):**
   * **Kiri:** Kolom pencarian cepat berbentuk pil putih (`rounded-full`) — berfungsi mencari fitur/panduan atau memfilter riwayat — diikuti tanggal hari ini & lencana status model aktif berwarna biru `#4E42F5` (mis. *"Model ANN Siap • 8 Fitur"*).
   * **Kanan:** Tombol ikon bulat kecil (Panduan Cepat, Info Model) serta lencana identitas **MABAR v1.0**.
3. **Main Content Area:**
   * Latar `#F4F6FB`, *padding* `24px–32px`, menggunakan sistem **12-Column Bento Grid** dengan *gap* `20px`.

### 4.2 Radius Sudut & Bayangan (*Shape & Elevation*)
* **Wadah Aplikasi / Kartu Besar:** `border-radius: 22px`
* **Kartu Ringkasan / Sub-kartu:** `border-radius: 18px`
* **Tombol CTA, Input Pencarian, & *Status Pill*:** `border-radius: 9999px` (*full pill*) atau `14px` untuk tombol blok
* **Bayangan Kartu Standar:** `0 8px 24px -4px rgba(24, 27, 41, 0.04)` (sangat lembut, menghindari *drop shadow* gelap)
* **Bayangan Kartu *Hero* Indigo:** `0 12px 28px -6px rgba(78, 66, 245, 0.28)`

---

## 5. Pemetaan Komponen Referensi ke Fitur MABAR

Tabel berikut memetakan elemen khas pada gambar referensi menjadi komponen fungsional di website **MABAR**:

| Elemen pada Referensi | Adaptasi di Website MABAR |
| :--- | :--- |
| **Kartu KPI Ungu-Biru Solid (`Total revenue`) + panah bulat putih `↗`** | **Kartu Hero Hasil Risiko Utama:** Menampilkan kategori risiko terpilih (`Rendah / Sedang / Tinggi`), persentase probabilitas tertinggi, *badge* singkat, dan tombol panah bulat `↗` untuk melompat ke detail rekomendasi. Saat belum disubmit, menampilkan ringkasan kesiapan skrining. |
| **3 Kartu KPI Putih (`Total orders`, `Total visitors`, `Net profit`)** | **3 Kartu Ringkasan Cepat Profil Input:** Menampilkan *Durasi Main/Hari*, *Skor Nyeri NPRS*, dan *Status Tes Phalen* dengan *pill* indikator kondisi (Aman / Waspada / Kritis). |
| **Grafik Batang Vertikal Membulat (`Revenue`)** | **Grafik Profil Faktor Risiko (8 Fitur):** 8 batang vertikal membulat berwarna `#4E42F5` yang memvisualisasikan skor normalisasi tiap fitur input pengguna (skala 0–100%) sehingga gamer langsung melihat faktor mana yang paling membebani pergelangan tangannya. |
| **Donut Chart + Legenda Samping (`Sales by Category`)** | **Grafik Probabilitas Output ANN (*Softmax*):** *Donut chart* 3 segmen berwarna Mint Green (`Rendah`), Warm Amber (`Sedang`), dan Coral Red (`Tinggi`) lengkap dengan daftar persentase presisi di sisi kanan. |
| **Dua Kartu Bawah dengan Tombol Bulat Gelap di Tengah (`98 orders \| 17 customers`)** | **Kartu Aksi Cepat Ergonomi:** Sisi kiri untuk **Timer Tes Phalen 60 Detik** (langsung klik untuk uji mandiri), sisi kanan untuk **Saran Peregangan Prioritas**, dihubungkan ikon panah bulat gelap di pertemuan kedua kartu. |
| **4 Kartu Berpita Warna di Atas (`New`, `Await`, `On way`, `Delivered`)** | **Kartu Statistik Riwayat Skrining:** 4 kartu di halaman Riwayat dengan pita atas warna Periwinkle (*Total Cek*), Mint (*Risiko Rendah*), Amber (*Risiko Sedang*), dan Coral (*Risiko Tinggi*). |
| **Bar Pencarian + Filter Chips + Tombol Gelap (`+ Add order`) + Tabel** | **Panel Riwayat Skrining Sesi:** Dilengkapi *search*, *chip* filter kategori risiko, tombol `Export CSV`, tombol gelap `+ Skrining Baru`, dan tabel riwayat lapang dengan *status pill* pastel. |

---

## 6. Cetak Biru 4 Halaman Utama (Navigasi Sidebar Rail)

Website **MABAR** terdiri dari 4 halaman yang diakses melalui *slim icon rail* di sebelah kiri, dengan **Skrining Dini** sebagai halaman beranda utama (*default*).

### Halaman 1: Skrining Dini CTS (Beranda Utama — Core Feature)
Mengutamakan kemudahan pengisian 8 fitur sekaligus langsung menampilkan hasil analisis ANN dalam satu alur yang rapi.

```text
+------+-----------------------------------------------------------------------+
| LOGO | [ Search fitur/panduan... ]   Tanggal • Model ANN Aktif   [?] [Info]  |
+------+-----------------------------------------------------------------------+
|      | Halo, Gamer! 👋                              [Preset Demo v] [Reset]  |
| [●]  | Cek estimasi risiko CTS pergelangan tanganmu dalam < 1 menit.         |
|  1   |                                                                       |
|      | +-----------------------------------+ +-----------------------------+ |
| [ ]  | | FORM SKRINING MANDIRI (8 FITUR)   | | [HERO CARD #4E42F5]         | |
|  2   | |                                   | | Estimasi Risiko CTS      ↗  | |
|      | | Bagian A: Kebiasaan & Ergonomi    | | RISIKO SEDANG    [68,4%]    | |
| [ ]  | | 1. Durasi Main/Hari   [===o--] 5j | +-----------------------------+ |
|  3   | | 2. Pergelangan Tekuk  [===o--] 3  | +-----------------------------+ |
|      | | 3. Jeda Istirahat     [==o---] 2  | | PROBABILITAS SOFTMAX (ANN)  | |
| [ ]  | |                                   | |   (  Donut  )  ● Rendah 22% | |
|  4   | | Bagian B: Gejala & Uji Mandiri    | |   (  Chart  )  ● Sedang 68% | |
|      | | 4. Nyeri NPRS (0-10)  [====o-] 5  | |                ● Tinggi 10% | |
|      | | 5. Kesemutan / Kebas  [===o--] 3  | +-----------------------------+ |
|      | | 6. Memburuk Malam     [==o---] 2  | +-----------------------------+ |
|      | | 7. Genggaman Lemah    [==o---] 2  | | PROFIL 8 FAKTOR (BAR CHART) | |
|      | | 8. Tes Phalen 60 dtk  (Neg)|(Pos) | |   ▄  ▆  ▃  █  ▆  ▄  ▄  ▂    | |
|      | |    [Buka Timer 60 Detik ->]       | +-----------------------------+ |
|      | |                                   | +--------------+--------------+ |
|      | | [   Analisis Risiko CTS (#2B2E3B) ] | Rekomendasi  |  Disclaimer  | |
|      | +-----------------------------------+ +--------------+--------------+ |
| [i]  |                                                                       |
+------+-----------------------------------------------------------------------+
```

**Detail UX Formulir 8 Fitur (Prioritas Utama):**
* **Pemisahan Visual 2 Grup:** *Kebiasaan & Ergonomi* (3 fitur) dan *Gejala Fisik & Tes Mandiri* (5 fitur) agar formulir terasa pendek dan mudah dipindai.
* **Kontrol Slider Ramah Pengguna:** Setiap *slider* menampilkan *badge* nilai + keterangan teks langsung di kanannya (mis. `3 — Kadang-kadang`, `6 — Nyeri Sedang`), sehingga pengguna tidak menebak arti angka 1–5 atau 0–10.
* **Tes Phalen Terintegrasi:** Input ke-8 memakai tombol pil ganda (*segmented toggle*) **Negatif (0)** vs **Positif (1)** dengan tautan cepat langsung ke timer 60 detik.
* **Preset Demo Presentasi:** *Dropdown* atau tombol kecil di kanan atas (`Gamer Santai`, `Gamer Rutin`, `Pro/Hardcore`) untuk mengisi 8 input secara otomatis saat demo di depan dosen.

---

### Halaman 2: Riwayat Skrining Sesi (Mengadaptasi Layar "Order List" Referensi)
Memungkinkan pengguna atau penguji membandingkan beberapa hasil uji coba skrining selama sesi berlangsung.
* **Baris Atas:** 4 kartu berpita warna (*Top-Cap Cards*) — **Total Skrining** (Periwinkle), **Risiko Rendah** (Mint), **Risiko Sedang** (Amber), **Risiko Tinggi** (Coral).
* **Toolbar:** Input pencarian, *filter chips* per kelas risiko, tombol **Export CSV**, dan tombol gelap **+ Skrining Baru**.
* **Tabel Riwayat:** Kolom `ID Sesi`, `Waktu`, `Durasi (Jam)`, `Nyeri (NPRS)`, `Tes Phalen`, `Keyakinan (%)`, dan `Status Risiko` (menggunakan *pastel status pill* yang sama persis dengan referensi).

---

### Halaman 3: Panduan Tes Phalen 60 Detik & Peregangan
* **Kartu Kiri (Timer Interaktif):** Lingkaran hitung mundur 60 detik berwarna `#4E42F5` dengan tombol **Mulai**, **Jeda**, **Reset**, serta tombol pintas **"Terapkan Hasil Negatif/Positif ke Form Skrining"**.
* **Kartu Kanan (Panduan & Ergonomi):** 3 kartu langkah cara melakukan Tes Phalen mandiri + 4 kartu peregangan ringan (*Prayer Stretch*, *Wrist Flexor Stretch*, *Tendon Gliding*, dan *Aturan Jeda 60 Menit*).

---

### Halaman 4: Arsitektur & Transparansi Model ANN
Khusus mendukung nilai tambah evaluasi akademik mata kuliah Kecerdasan Buatan:
* **4 Kartu Metrik Ringkas:** Dataset bersih (`286 record`), Akurasi data uji (`77,59%`), Macro F1-Score (`77,28%`), dan Arsitektur (`8 → 16 → Dropout 20% → 8 → 3`).
* **Visualisasi Alur Preprocessing → ANN:** Diagram blok horizontal dari 8 input → `StandardScaler` (`scaler_cts.pkl`) → *Hidden Layer 1 & 2 (ReLU)* → *Output Softmax* (`model_ann_cts_gamer.keras`).
* **Tabel Live Normalisasi (z-score):** Menampilkan nilai mentah input terakhir vs nilai hasil *scaling* yang masuk ke jaringan saraf tiruan.

---

## 7. Aturan Interaksi, Responsivitas & Etika Medis

* **Responsivitas Mobile (Penting bagi Gamer Mobile):**
  * Desktop (`≥ 1024px`): *Slim icon rail* di kiri + Bento Grid 2 kolom (Form 7 kolom, Hasil & Grafik 5 kolom).
  * Tablet & Ponsel (`< 1024px`): *Sidebar rail* berubah menjadi bilah navigasi bawah (*bottom navigation bar*) dengan 4 ikon yang sama; kartu hasil muncul tepat setelah tombol **Analisis Risiko CTS** ditekan dengan *auto-scroll* halus.
* **Umpan Balik Inferensi:** Saat tombol **Analisis Risiko CTS** ditekan, tombol menampilkan indikator singkat (*"Menganalisis dengan ANN..."*) selama respons Python kembali, lalu grafik *donut* dan *bar chart* beranimasi halus.
* **Penafian Medis (*Disclaimer*) Wajib:** Ditempatkan sebagai *banner* lembut yang tidak mengganggu visual namun selalu terlihat di bawah hasil prediksi: *"MABAR adalah alat skrining dini berbasis Artificial Neural Network untuk edukasi ergonomi, bukan diagnosis medis pasti. Konsultasikan ke dokter atau fisioterapis jika keluhan menetap."*

---

## 8. Rekomendasi Implementasi pada Stack Python

Karena website wajib menggunakan **Python** dan memuat langsung artefak hasil training (`model_ann_cts_gamer.keras` & `scaler_cts.pkl`), terdapat dua pendekatan implementasi terhadap desain di atas:

| Opsi Framework Python | Kesesuaian dengan Referensi Desain | Catatan Teknis |
| :--- | :--- | :--- |
| **Flask + HTML/Tailwind CSS + Chart.js (Sangat Direkomendasikan)** | **~95–100% presisi visual** — seluruh *slim rail*, kartu berpita warna, *donut chart*, *rounded bar chart*, dan tabel riwayat bisa direplikasi persis seperti referensi. | Backend `app.py` (Python/Flask) memuat `model_ann_cts_gamer.keras` & `scaler_cts.pkl` satu kali saat server menyala dan menyediakan endpoint `/api/predict` (JSON) serta `/export-csv`. |
| **Streamlit + Custom CSS** | **~70–75% presisi visual** — lebih cepat dibuat karena 100% file Python, tetapi *slim icon rail* dan kartu berpita warna membutuhkan banyak *override* CSS agar mendekati referensi. | Cocok jika syarat tugas mewajibkan 1 file Python murni tanpa folder `templates/`. |

### Rencana Struktur Proyek (Opsi Rekomendasi: Python Flask)
```text
mabar-cts-web/
├── app.py                          # Server Flask Python (load .keras & .pkl, routing, API /predict)
├── requirements.txt                # flask, tensorflow, scikit-learn, joblib, numpy, pandas
├── models/
│   ├── model_ann_cts_gamer.keras   # Model ANN hasil training
│   └── scaler_cts.pkl              # StandardScaler hasil training
├── templates/
│   └── index.html                  # UI Bento Dashboard (4 halaman terintegrasi, Tailwind + Chart.js)
├── static/
│   └── css/
│       └── style.css               # Design tokens, custom slider, dan styling mikro
├── PRD.md                          # Dokumen kebutuhan produk
└── DESIGN.md                       # Dokumen sistem desain ini
```