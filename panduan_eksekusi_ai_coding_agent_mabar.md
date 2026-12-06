# GUIDE_AGENT.md — Panduan Kerja untuk AI Coding Agent

Dokumen ini adalah instruksi operasional bagi *AI Coding Agent* (Cursor, Windsurf, Copilot, Cline, dll.) saat membangun proyek website **MABAR** (*Monitoring Awal Bahaya Aktivitas Repetitif*).

---

## 1. Peran & Prinsip Utama

Kamu bertindak sebagai **Full-Stack Python & UI Engineer** yang membangun aplikasi web skrining dini risiko *Carpal Tunnel Syndrome* (CTS) untuk gamer Indonesia menggunakan model **Artificial Neural Network (ANN)** yang sudah dilatih sebelumnya.

### Aturan Wajib (Non-Negotiable Rules)
1. **Wajib Backend Python:** Seluruh inferensi ANN **harus** dijalankan di backend Python (Flask) menggunakan file asli `models/model_ann_cts_gamer.keras` dan `models/scaler_cts.pkl`. **Dilarang keras** membuat rumus *if-else* palsu atau mengganti model dengan logika *hardcoded*.
2. **Urutan Fitur Mutlak:** Urutan 8 fitur yang masuk ke `scaler.transform()` dan `model.predict()` **harus 100% identik** dengan `DATA_CONTRACT.md`. Kesalahan urutan akan merusak prediksi ANN.
3. **Kepatuhan Desain 1:1:** Seluruh warna, radius sudut, *slim icon rail* di kiri, kartu *hero* Electric Indigo (`#4E42F5`), tombol gelap (`#2B2E3B`), kartu berpita warna pastel, *donut chart*, dan *rounded bar chart* **harus mengikuti `DESIGN.md`**.
4. **Prioritas Skrining Dini:** Halaman default saat aplikasi dibuka adalah **Halaman 1: Skrining Dini CTS**. Pengguna harus bisa langsung mengisi 8 fitur dan melihat hasil tanpa klik navigasi tambahan.
5. **Etika Medis:** Selalu tampilkan *disclaimer* bahwa MABAR adalah alat skrining dini & edukasi ergonomi, **bukan** diagnosis medis pasti.
6. **Bahasa Antarmuka:** Gunakan **Bahasa Indonesia** yang natural, ramah gamer, namun tetap rapi untuk presentasi tugas kuliah AI.

---

## 2. Urutan Langkah Pengerjaan (*Build Order*)

Kerjakan proyek secara bertahap sesuai urutan berikut. Jangan melompat ke frontend sebelum backend inferensi terverifikasi berjalan.

### Tahap 1: Setup Proyek & Dependensi
- Buat struktur folder sesuai `ARCHITECTURE.md`.
- Buat `requirements.txt` berisi:
  - `flask`
  - `tensorflow`
  - `scikit-learn`
  - `joblib`
  - `numpy`
  - `pandas`
- Pastikan folder `models/` sudah siap menampung `model_ann_cts_gamer.keras` dan `scaler_cts.pkl`.

### Tahap 2: Modul Inferensi ANN (`services/predictor.py`)
- Implementasikan class `CTSPredictor` yang memuat model Keras dan `StandardScaler` satu kali saat inisialisasi.
- Implementasikan fungsi validasi input berdasarkan batas rentang di `DATA_CONTRACT.md`.
- Implementasikan metode `predict(payload: dict) -> dict` yang mengembalikan:
  - `predicted_class` (`0`, `1`, `2`)
  - `predicted_label` (`Rendah`, `Sedang`, `Tinggi`)
  - `confidence` (persentase 2 desimal)
  - `probabilities` (dictionary 3 kelas dalam persen)
  - `scaled_features` (list berisi nilai mentah, `mean`, `scale`, dan `z_score`)
  - `recommendations` (list saran ergonomi sesuai kelas)

### Tahap 3: Server Flask & API (`app.py`)
- Buat *instance* Flask dan inisialisasi `CTSPredictor` di level aplikasi.
- Implementasikan 4 route sesuai `ARCHITECTURE.md`:
  - `GET /`
  - `POST /api/predict`
  - `GET /api/model-info`
  - `POST /api/export-csv`
- Tambahkan penanganan error HTTP `400` dan `500` dalam format JSON yang bersih.

### Tahap 4: Styling & Design Tokens (`static/css/style.css`)
- Definisikan CSS variables sesuai Bagian 2 di `DESIGN.md` (`#F4F6FB`, `#4E42F5`, `#2B2E3B`, `#5CE08E`, `#FBD865`, `#F49062`, `#7E9AF7`).
- Buat *custom styling* untuk *range slider* agar terasa halus dan modern.
- Buat kelas responsif untuk *slim icon rail* desktop (kiri) dan *bottom navigation bar* mobile (bawah).

### Tahap 5: Antarmuka Bento Dashboard (`templates/index.html`)
- Bangun kerangka aplikasi (*App Shell*): *Left Slim Icon Rail* (4 menu), *Top Utility Bar*, dan *Main Content Area* (12-column Bento Grid).
- Bangun **4 Halaman (Tab)** dalam satu tampilan mulus tanpa *reload*:
  1. **Skrining Dini CTS** (Form 8 fitur 2 grup, Preset Demo Cepat, Kartu Hero Hasil, Donut Chart Softmax, Bar Chart 8 Faktor, Rekomendasi & Disclaimer).
  2. **Riwayat Skrining Sesi** (4 Kartu Berpita Warna, Search & Filter Chips, Export CSV, Tabel Riwayat dengan *pastel status pill*).
  3. **Panduan Tes Phalen & Peregangan** (Timer 60 detik interaktif dengan tombol langsung terapkan hasil ke form + panduan peregangan aman).
  4. **Arsitektur & Transparansi ANN** (4 Kartu Metrik, Diagram Alur Layer `8 → 16 → Dropout 20% → 8 → 3`, Tabel Live *z-score*).

### Tahap 6: Logika Interaktif Frontend (`static/js/app.js`)
- Hubungkan form 8 fitur ke `POST /api/predict` menggunakan `fetch()`.
- Render dan perbarui grafik **Chart.js** (*Donut Chart* & *Rounded Bar Chart*) secara dinamis tanpa membuat *instance* duplikat (`chart.destroy()` atau `chart.update()`).
- Implementasikan *Timer Phalen 60 detik* (Mulai, Jeda, Reset, dan tombol *Apply to Form*).
- Implementasikan penyimpanan & filter riwayat sesi menggunakan `localStorage` serta fitur unduh CSV via `POST /api/export-csv`.
- **Jangan gunakan `alert()` atau `confirm()` bawaan browser**; gunakan notifikasi *toast* halus di sudut kanan bawah.

---

## 3. Daftar Periksa Verifikasi (*Definition of Done*)

Sebelum menyatakan pekerjaan selesai, pastikan seluruh poin berikut terpenuhi:
- [ ] `python app.py` berjalan tanpa error dan berhasil memuat `.keras` serta `.pkl`.
- [ ] Mengirim 3 *Preset Demo* (`Gamer Santai`, `Gamer Rutin`, `Pro/Hardcore`) ke `/api/predict` menghasilkan prediksi yang logis (`Rendah`, `Sedang`, `Tinggi`) dengan total probabilitas Softmax = 100%.
- [ ] Mengirim input di luar rentang (misal `nyeri_pergelangan_nprs = 15`) ditolak oleh backend dengan status `400 Bad Request`.
- [ ] Semua 4 halaman di *sidebar rail* berfungsi tanpa *console error* di browser.
- [ ] Tampilan tetap rapi di layar laptop (1366×768 / 1440×900) maupun layar ponsel (375×812).
- [ ] Fitur *Export CSV* pada halaman Riwayat menghasilkan file CSV valid yang bisa dibuka di Excel.