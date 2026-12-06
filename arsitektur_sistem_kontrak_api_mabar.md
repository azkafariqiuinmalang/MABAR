# ARCHITECTURE.md — Arsitektur Sistem Website MABAR

Dokumen ini menjelaskan arsitektur teknis, struktur direktori, alur data (*data flow*), dan kontrak API untuk aplikasi web **MABAR** (*Monitoring Awal Bahaya Aktivitas Repetitif*).

---

## 1. Ringkasan Tech Stack

| Lapisan | Teknologi | Peran |
| :--- | :--- | :--- |
| **Backend Server** | Python 3.10+ & **Flask** | Menyajikan halaman web, mengelola *routing*, validasi input, dan menjalankan inferensi ANN |
| **Machine Learning** | **TensorFlow/Keras**, **Scikit-learn**, **Joblib**, **NumPy** | Memuat `model_ann_cts_gamer.keras` dan `scaler_cts.pkl` satu kali saat *startup* |
| **Frontend UI** | **HTML5**, **Tailwind CSS (CDN)**, **Vanilla JavaScript** | Mengimplementasikan *Soft-UI Bento Dashboard* sesuai `DESIGN.md` |
| **Visualisasi Data** | **Chart.js (CDN)** | Merender *Donut Chart* probabilitas *Softmax* dan *Rounded Bar Chart* profil 8 faktor |
| **Penyimpanan Sesi** | `localStorage` (Browser) | Menyimpan riwayat skrining sementara selama sesi demo tanpa memerlukan *database* eksternal |

---

## 2. Struktur Direktori Proyek

AI Agent **wajib** mengikuti struktur direktori berikut agar rapi dan mudah dijalankan:

```text
mabar-cts-web/
├── app.py                          # Entry point server Flask (load model, routes, API endpoints)
├── requirements.txt                # Daftar dependensi Python
├── README.md                       # Panduan instalasi & cara menjalankan lokal
├── DESIGN.md                       # Sistem desain & cetak biru UI/UX
├── ARCHITECTURE.md                 # Dokumen arsitektur sistem ini
├── GUIDE_AGENT.md                  # Aturan kerja & urutan eksekusi AI Agent
├── DATA_CONTRACT.md                # Skema 8 fitur, validasi, & logika rekomendasi
├── models/
│   ├── model_ann_cts_gamer.keras   # Model ANN terlatih (Input 8 -> 16 -> Dropout -> 8 -> 3)
│   ├── scaler_cts.pkl              # StandardScaler terlatih
│   └── scaler_params_cts.json      # Metadata fitur, mean, scale, dan nama kelas
├── services/
│   ├── __init__.py
│   └── predictor.py                # Modul isolasi pemuatan model, validasi, & inferensi ANN
├── templates/
│   └── index.html                  # Single-page Bento Dashboard (4 tab navigasi terintegrasi)
└── static/
    ├── css/
    │   └── style.css               # Design tokens, custom slider, & micro-interactions
    └── js/
        └── app.js                  # Logika UI, fetch API /api/predict, Chart.js, Timer Phalen, & Riwayat
```

---

## 3. Alur Data (*End-to-End Inference Flow*)

1. **Inisialisasi Server (`app.py` → `services/predictor.py`):**
   * Saat server Flask menyala, `CTSPredictor` memuat `models/model_ann_cts_gamer.keras` dan `models/scaler_cts.pkl` **satu kali ke memori** (*singleton pattern*) agar tidak terjadi *reload* berulang setiap ada permintaan.
2. **Input Pengguna (`templates/index.html` + `static/js/app.js`):**
   * Pengguna mengisi 8 parameter skrining (atau memilih *Preset Demo*) lalu menekan tombol **"Analisis Risiko CTS"**.
   * Frontend mengirim permintaan `POST /api/predict` berisi JSON 8 fitur.
3. **Validasi & Inferensi (`services/predictor.py`):**
   * Backend memvalidasi keberadaan, tipe data, dan rentang nilai ke-8 fitur sesuai `DATA_CONTRACT.md`.
   * Fitur disusun menjadi array 2D berbentuk `(1, 8)` dalam **urutan yang persis sama dengan saat training**.
   * Array dinormalisasi memakai `scaler.transform(X_raw)` → menghasilkan `X_scaled` (*z-score*).
   * `model.predict(X_scaled, verbose=0)` menghasilkan vektor probabilitas 3 kelas (*Softmax*).
   * Backend menentukan kelas prediksi (`argmax`), menyusun rekomendasi ergonomi sesuai kelas, dan mengembalikan JSON lengkap ke frontend.
4. **Pembaruan UI (`static/js/app.js`):**
   * Frontend memperbarui Kartu *Hero*, *Donut Chart* probabilitas, *Bar Chart* profil faktor, rekomendasi, tabel *Live z-score* di halaman Arsitektur ANN, dan menyimpan entri ke riwayat sesi (`localStorage`).

---

## 4. Kontrak REST API

### 4.1 `GET /`
* **Deskripsi:** Merender halaman utama `templates/index.html`.
* **Response:** `200 OK` (HTML).

### 4.2 `POST /api/predict`
* **Deskripsi:** Menjalankan normalisasi `StandardScaler` dan inferensi model ANN untuk 8 fitur skrining.
* **Request Body (`application/json`):**
```json
{
  "durasi_main_jam_hari": 7.5,
  "posisi_pergelangan_menekuk": 4,
  "frekuensi_jeda_istirahat": 2,
  "nyeri_pergelangan_nprs": 6,
  "kesemutan_atau_kebas": 4,
  "gejala_memburuk_malam_hari": 3,
  "penurunan_kekuatan_genggaman": 3,
  "tes_phalen_mandiri": 1
}
```
* **Response Sukses (`200 OK`):**
```json
{
  "status": "success",
  "predicted_class": 2,
  "predicted_label": "Tinggi",
  "confidence": 86.42,
  "probabilities": {
    "Rendah": 1.15,
    "Sedang": 12.43,
    "Tinggi": 86.42
  },
  "scaled_features": [
    {
      "name": "durasi_main_jam_hari",
      "raw": 7.5,
      "mean": 4.5785,
      "scale": 2.4453,
      "z_score": 1.1947
    }
  ],
  "recommendations": [
    "Segera istirahatkan pergelangan tangan dan kurangi sesi bermain intensif.",
    "Pertimbangkan penggunaan penyangga pergelangan (wrist splint) saat tidur malam.",
    "Disarankan berkonsultasi ke dokter atau fisioterapis untuk evaluasi saraf medianus."
  ]
}
```
* **Response Error Validasi (`400 Bad Request`):**
```json
{
  "status": "error",
  "message": "Nilai 'nyeri_pergelangan_nprs' harus berada di rentang 0 hingga 10."
}
```

### 4.3 `GET /api/model-info`
* **Deskripsi:** Mengembalikan metadata arsitektur model, daftar fitur, serta metrik evaluasi untuk ditampilkan pada halaman **Arsitektur & Transparansi ANN**.
* **Response (`200 OK`):** JSON berisi `architecture`, `dataset_summary`, `metrics` (`accuracy: 77.59`, `macro_f1: 77.28`), dan `feature_names`.

### 4.4 `POST /api/export-csv`
* **Deskripsi:** Menerima array JSON riwayat skrining sesi dari frontend dan mengembalikannya sebagai file `.csv` siap unduh (`Content-Type: text/csv`).

---

## 5. Penanganan Error & Keamanan Dasar

* **Fallback File Model:** Jika `models/model_ann_cts_gamer.keras` atau `models/scaler_cts.pkl` tidak ditemukan saat *startup*, server harus memunculkan pesan error terminal yang jelas berisi instruksi penempatan file hasil training.
* **Validasi Ganda:** Validasi rentang input diterapkan di frontend (atribut `min`/`max` pada *slider*) sekaligus di backend Python (`services/predictor.py`) agar API tidak bisa menerima nilai `NaN`, string, atau angka di luar batas.
* **Non-Diagnostic Guardrail:** Tidak ada endpoint yang menyimpan identitas pribadi (nama/NIK/email) ke server.