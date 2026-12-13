<div align="center">

  <br />
  <img src="static/img/mabar-wordmark.svg" alt="MABAR — Monitoring Awal Bahaya Aktivitas Repetitif" width="440" />
  <br /><br />

  **Platform Web Skrining Dini Risiko *Carpal Tunnel Syndrome* (CTS) Berbasis *Artificial Neural Network* untuk Gamer Indonesia**

  <br />

  ![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
  ![Flask](https://img.shields.io/badge/Flask-Backend_API-2B2E3B?style=for-the-badge&logo=flask&logoColor=white)
  ![TensorFlow](https://img.shields.io/badge/TensorFlow_%2F_Keras-ANN_Model-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
  ![scikit-learn](https://img.shields.io/badge/Scikit--Learn-StandardScaler-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
  ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-Soft_Bento_UI-4E42F5?style=for-the-badge&logo=tailwindcss&logoColor=white)
  ![Chart.js](https://img.shields.io/badge/Chart.js-Data_Viz-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

  <br />

  [Tentang MABAR](#-tentang-mabar) •
  [Filosofi Logo](#-identitas-visual--filosofi-logo) •
  [Fitur Utama](#-fitur-utama) •
  [Model ANN & Data](#-arsitektur-model-ann--8-fitur-input) •
  [REST API](#-dokumentasi-rest-api) •
  [Instalasi](#-cara-menjalankan-secara-lokal)

</div>

---

> [!IMPORTANT]
> **Penafian Medis (*Medical Disclaimer*):** **MABAR** dirancang sebagai **alat skrining dini dan edukasi ergonomi preventif**, **bukan** alat diagnosis medis pasti pengganti dokter, fisioterapis, maupun pemeriksaan penunjang klinis (seperti EMG atau USG). Jika keluhan nyeri, kesemutan, atau kelemahan genggaman menetap, segera konsultasikan ke tenaga kesehatan profesional.

---

## 🎯 Tentang MABAR

Aktivitas bermain game dengan durasi panjang dan gerakan tangan berulang—baik saat menggenggam ponsel secara intensif maupun menggunakan *mouse* dan *keyboard*—meningkatkan tekanan mekanis pada **saraf medianus** di terowongan karpal (*carpal tunnel*) pergelangan tangan. Kondisi ini menempatkan gamer kasual, kompetitif, hingga calon *pro player* pada risiko mengalami **Carpal Tunnel Syndrome (CTS)**.

**MABAR (*Monitoring Awal Bahaya Aktivitas Repetitif*)** hadir sebagai platform web modern bergaya *Clean Health-Tech Soft-UI Bento Dashboard* yang memanfaatkan model **Artificial Neural Network (ANN)** terlatih di backend Python Flask. Dalam waktu **kurang dari 60 detik**, gamer dapat mengisi 8 parameter kebiasaan bermain serta gejala fisik mandiri untuk mendapatkan:

* Estimasi kategori risiko utama (**Rendah**, **Sedang**, **Tinggi**) langsung dari model Keras (`model_ann_cts_gamer.keras`).
* Visualisasi probabilitas **Softmax 3 kelas** secara presisi (*Donut Chart*).
* Analisis **Profil Beban 8 Faktor** (*Rounded Bar Chart*) untuk melihat faktor mana yang paling membebani pergelangan tangan.
* Rekomendasi ergonomi personal, **Timer Tes Phalen 60 Detik** interaktif, serta transparansi *live z-score* `StandardScaler`.

---

## 🎨 Identitas Visual & Filosofi Logo

<div align="center">
  <table>
    <tr>
      <td align="center" width="180" bgcolor="#181B29">
        <br />
        <img src="static/img/mabar-icon.svg" alt="Ikon Utama MABAR" width="96" />
        <br /><br />
        <sub><font color="#FFFFFF"><strong>App Icon Utama</strong></font></sub>
        <br /><br />
      </td>
      <td align="center" width="180" bgcolor="#FFFFFF">
        <br />
        <img src="static/img/mabar-icon-mono.svg" alt="Ikon Monokrom MABAR" width="96" />
        <br /><br />
        <sub><strong>Varian Monokrom</strong></sub>
        <br /><br />
      </td>
      <td align="left">
        <strong>Konsep: "Perisai Saraf &amp; Neural M"</strong>
        <ul>
          <li><strong>Perisai <em>Squircle</em> Electric Indigo (<code>#4E42F5</code>):</strong> Melambangkan perlindungan dini preventif sebelum cedera terjadi sekaligus selaras dengan karakter <em>Soft-UI Bento</em>.</li>
          <li><strong>Inisial "M" &amp; Lengkung Terowongan Karpal:</strong> Memadukan siluet ergonomis pegangan kontroler gaming dengan lengkung <em>carpal tunnel</em> pergelangan tangan.</li>
          <li><strong>Cabang Saraf Medianus &amp; Sinapsis ANN:</strong> Tiga garis bercabang dari lembah "M" merepresentasikan jalur saraf medianus sekaligus propagasi sinyal jaringan saraf tiruan.</li>
          <li><strong>Tiga Node Warna Semantik:</strong> <code>#5CE08E</code> Mint (Risiko Rendah), <code>#FBD865</code> Amber (Risiko Sedang), dan <code>#F49062</code> Coral (Risiko Tinggi) mewakili 3 kelas <em>Softmax</em> MABAR.</li>
        </ul>
      </td>
    </tr>
  </table>
</div>

> Pratinjau interaktif seluruh ukuran logo (`108px`, `44px`, `32px`, `16px`, *wordmark*, dan monokrom) tersedia di [`static/img/brand-preview.html`](static/img/brand-preview.html).

---

## ✨ Fitur Utama

MABAR mengusung antarmuka *single-page Bento Dashboard* responsif (*slim icon rail* di desktop & *bottom navigation bar* di mobile) yang terbagi menjadi **4 halaman terintegrasi**:

| Halaman | Fungsi & Fitur Utama |
| :--- | :--- |
| **1. Skrining Dini CTS** *(Beranda)* | • Formulir interaktif 8 parameter dibagi menjadi 2 grup (*Kebiasaan & Ergonomi* dan *Gejala Fisik & Uji Mandiri*) dengan *slider* berlabel deskriptif.<br>• **3 Preset Demo Cepat** (*Gamer Santai*, *Gamer Rutin*, *Pro / Hardcore*) untuk pengujian & presentasi.<br>• **Kartu Hero** Electric Indigo (`#4E42F5`), **Donut Chart** Softmax 3 kelas, **Rounded Bar Chart** profil beban 8 faktor, 3 kartu KPI cepat, rekomendasi ergonomi personal, serta *disclaimer* medis. |
| **2. Riwayat Skrining Sesi** | • Penyimpanan lokal berbasis `localStorage` tanpa mengumpulkan identitas pribadi (nama/email/NIK).<br>• **4 Kartu Ringkasan Berpita Warna** (*Total*, *Rendah*, *Sedang*, *Tinggi*), pencarian, *filter chips*, tombol **Muat Kembali** ke form, dan **Export CSV** (`UTF-8 BOM` siap buka di Microsoft Excel). |
| **3. Tes Phalen 60 Detik & Peregangan** | • **Timer Hitung Mundur 60 Detik** berbentuk cincin SVG interaktif (*Mulai*, *Jeda*, *Reset*) lengkap dengan tombol pintas **"Terapkan Negatif (0) / Positif (1) ke Form"**.<br>• Panduan 3 langkah melakukan Tes Phalen mandiri + 4 gerakan peregangan aman (*Prayer Stretch*, *Wrist Flexor Stretch*, *Tendon Gliding*, dan *Aturan Jeda 60 Menit*). |
| **4. Arsitektur & Transparansi ANN** | • Menampilkan 4 metrik evaluasi model (`286 record`, Akurasi `77,59%`, Macro F1 `77,28%`, `307 parameter`).<br>• Diagram blok *pipeline* inferensi `Preprocessing → ANN` yang dibaca langsung dari objek model Keras aktif.<br>• **Tabel Live Normalisasi (`StandardScaler` z-score)** yang memperlihatkan nilai mentah (`x`), `mean (μ)`, `scale (σ)`, dan `z-score` dari input terakhir. |

---

## 🧠 Arsitektur Model ANN & 8 Fitur Input

Backend Python memuat model **`models/model_ann_cts_gamer.keras`** dan **`models/scaler_cts.pkl`** satu kali saat server menyala (*singleton pattern*) untuk inferensi nyata berlatensi rendah (`< 150 ms`).

```mermaid
flowchart LR
    A["8 Input Fitur<br/>(Vektor 1×8)"] --> B["StandardScaler<br/>scaler_cts.pkl<br/>z = (x − μ) / σ"]
    B --> C["Hidden Layer 1<br/>Dense 16 · ReLU<br/>(144 params)"]
    C --> D["Regularisasi<br/>Dropout 20%<br/>(rate = 0.2)"]
    D --> E["Hidden Layer 2<br/>Dense 8 · ReLU<br/>(136 params)"]
    E --> F["Output Layer<br/>Dense 3 · Softmax<br/>(27 params)"]
    F --> G["Klasifikasi Risiko CTS<br/>0: Rendah | 1: Sedang | 2: Tinggi"]
```

### Ringkasan Evaluasi Model
| Metrik / Atribut | Nilai |
| :--- | :--- |
| **Dataset Bersih** | `286 record` survei gamer Indonesia |
| **Akurasi Data Uji (*Test Accuracy*)** | `77,59%` |
| **Macro F1-Score** | `77,28%` |
| **Total Parameter Terlatih** | `307 parameter` (`144 + 0 + 136 + 27`) |
| **Preprocessing** | `StandardScaler` (*z-score normalization*) |

### Urutan Mutlak 8 Fitur Input (`scaler_params_cts.json`)
| Indeks | JSON Key | Tipe | Rentang | Keterangan |
| :---: | :--- | :---: | :---: | :--- |
| `0` | `durasi_main_jam_hari` | `float` | `0.5 – 12.0` | Rata-rata durasi bermain game per hari (jam) |
| `1` | `posisi_pergelangan_menekuk` | `int` | `1 – 5` | `1` Selalu netral → `5` Menekuk tajam |
| `2` | `frekuensi_jeda_istirahat` | `int` | `1 – 5` | `1` Tidak pernah → `5` Rutin tiap 30–60 mnt *(protektif)* |
| `3` | `nyeri_pergelangan_nprs` | `int` | `0 – 10` | `0` Tidak nyeri, `1–3` Ringan, `4–6` Sedang, `7–10` Berat |
| `4` | `kesemutan_atau_kebas` | `int` | `1 – 5` | `1` Tidak pernah → `5` Sangat sering / menetap |
| `5` | `gejala_memburuk_malam_hari` | `int` | `1 – 5` | `1` Tidak pernah → `5` Sangat sering terbangun |
| `6` | `penurunan_kekuatan_genggaman` | `int` | `1 – 5` | `1` Normal/kuat → `5` Sangat lemah |
| `7` | `tes_phalen_mandiri` | `int` | `0` / `1` | `0` Negatif (tidak kesemutan), `1` Positif (kesemutan) |

### Hasil Inferensi 3 Preset Demo Presentasi
| Preset Demo | Ringkasan Profil | Prediksi ANN | Keyakinan Softmax |
| :--- | :--- | :---: | :---: |
| **Gamer Santai** | `2.0 jam/hari`, jeda `4`, nyeri `1`, Phalen `Negatif` | 🟢 **Risiko Rendah (0)** | `98,78%` |
| **Gamer Rutin** | `4.8 jam/hari`, jeda `3`, nyeri `4`, Phalen `Negatif` | 🟡 **Risiko Sedang (1)** | `61,34%` |
| **Pro / Hardcore** | `8.5 jam/hari`, jeda `1`, nyeri `7`, Phalen `Positif` | 🔴 **Risiko Tinggi (2)** | `93,77%` |

---

## 🔌 Dokumentasi REST API

| Method | Endpoint | Deskripsi |
| :---: | :--- | :--- |
| `GET` | `/` | Merender antarmuka utama *Soft-UI Bento Dashboard* (`templates/index.html`) |
| `POST` | `/api/predict` | Validasi ketat 8 fitur (`400 Bad Request` bila di luar rentang/tipe salah), normalisasi `StandardScaler`, dan inferensi ANN Softmax |
| `GET` | `/api/model-info` | Mengembalikan metadata arsitektur layer Keras, parameter `mean`/`scale`, metrik evaluasi, dan preset demo |
| `POST` | `/api/export-csv` | Mengonversi array JSON riwayat skrining sesi menjadi file `.csv` (`UTF-8 BOM`) siap unduh |

<details>
<summary><strong>Lihat Contoh Request &amp; Response <code>POST /api/predict</code></strong></summary>

**Request Body (`application/json`):**
```json
{
  "durasi_main_jam_hari": 8.5,
  "posisi_pergelangan_menekuk": 5,
  "frekuensi_jeda_istirahat": 1,
  "nyeri_pergelangan_nprs": 7,
  "kesemutan_atau_kebas": 4,
  "gejala_memburuk_malam_hari": 4,
  "penurunan_kekuatan_genggaman": 4,
  "tes_phalen_mandiri": 1
}
```

**Response Sukses (`200 OK`):**
```json
{
  "status": "success",
  "predicted_class": 2,
  "predicted_label": "Tinggi",
  "confidence": 93.77,
  "probabilities": {
    "Rendah": 0.0,
    "Sedang": 6.23,
    "Tinggi": 93.77
  },
  "scaled_features": [
    {
      "name": "durasi_main_jam_hari",
      "label": "Durasi Main/Hari (Jam)",
      "raw": 8.5,
      "mean": 4.5785,
      "scale": 2.4453,
      "z_score": 1.6037
    }
  ],
  "recommendations": [
    "Segera istirahatkan pergelangan tangan dan kurangi beban aktivitas gaming intensif secara signifikan.",
    "Pertimbangkan penggunaan penyangga pergelangan (wrist splint) terutama saat tidur malam untuk menjaga posisi netral.",
    "Disarankan berkonsultasi ke dokter atau fisioterapis untuk pemeriksaan klinis saraf medianus lebih lanjut."
  ]
}
```

</details>

---

## 📁 Struktur Direktori Proyek

```text
MABAR/
├── app.py                                        # Server Flask & REST API endpoints
├── requirements.txt                              # Daftar dependensi Python
├── models/
│   ├── model_ann_cts_gamer.keras                 # Model ANN terlatih (Keras)
│   ├── scaler_cts.pkl                            # StandardScaler terlatih
│   ├── scaler_params_cts.json                    # Metadata urutan fitur, mean, scale
│   └── model_ann_cts_gamer.tflite                # Artefak model TFLite
├── services/
│   ├── __init__.py
│   └── predictor.py                              # Singleton CTSPredictor, validasi, & inferensi
├── templates/
│   └── index.html                                # Soft-UI Bento Dashboard (4 tab terintegrasi)
├── static/
│   ├── css/style.css                             # Design tokens, custom slider, responsive rail
│   ├── js/app.js                                 # Integrasi API, Chart.js, Timer Phalen, Riwayat
│   └── img/
│       ├── mabar-icon.svg                        # Ikon aplikasi & favicon utama
│       ├── mabar-wordmark.svg                    # Logo horizontal lengkap (wordmark)
│       ├── mabar-icon-mono.svg                   # Varian logo monokrom
│       └── brand-preview.html                    # Pratinjau identitas visual & filosofi logo
└── *.md                                          # Dokumen PRD, Design System, Arsitektur, & Kontrak Data
```

---

## 🚀 Cara Menjalankan Secara Lokal

### Prasyarat
* **Python 3.10+** dan `pip`

### Langkah Instalasi & Jalankan

1. **Clone repository:**
   ```bash
   git clone https://github.com/azkafariqiuinmalang/MABAR.git
   cd MABAR
   ```

2. **(Opsional) Buat dan aktifkan virtual environment:**
   ```bash
   python -m venv .venv
   # Windows (PowerShell):
   .\.venv\Scripts\Activate.ps1
   # macOS / Linux:
   source .venv/bin/activate
   ```

3. **Instal seluruh dependensi:**
   ```bash
   # Mode lokal penuh (TensorFlow/Keras + Scikit-Learn):
   pip install -r requirements-local.txt

   # Atau mode ringan (identik dengan runtime Vercel):
   pip install -r requirements.txt
   ```

4. **Jalankan server Flask:**
   ```bash
   python app.py
   ```

5. **Akses aplikasi di browser:**
   * Dashboard Utama MABAR: **`http://127.0.0.1:5000`**
   * Pratinjau Brand & Filosofi Logo: **`http://127.0.0.1:5000/static/img/brand-preview.html`**

### Deploy Fullstack ke Vercel (Frontend + Backend Flask)
Repository ini sudah dilengkapi [`vercel.json`](vercel.json), [`api/index.py`](api/index.py), dan [`models/model_ann_weights.npz`](models/model_ann_weights.npz) (ekspor 307 parameter asli `.keras` dengan selisih `< 1e-6`) sehingga langsung siap di-deploy ke **Vercel**:
1. Buka **[vercel.com](https://vercel.com/)** → **Add New Project** → pilih repository `azkafariqiuinmalang/MABAR`.
2. Klik **Deploy** (tanpa perlu konfigurasi tambahan — Vercel otomatis membaca `vercel.json` dan `requirements.txt`).

---

## 📚 Dokumen Spesifikasi Proyek

* [Product Requirements Document (PRD)](product_requirements_document_mabar.md)
* [Design System & UI Blueprint](design_system_ui_blueprint_mabar.md)
* [Arsitektur Sistem & Kontrak REST API](arsitektur_sistem_kontrak_api_mabar.md)
* [Kontrak Data ML & Logika Rekomendasi](kontrak_data_ml_logika_rekomendasi_mabar.md)
* [Panduan Eksekusi & Daftar Periksa Verifikasi](panduan_eksekusi_ai_coding_agent_mabar.md)

---

<div align="center">
  <sub>Dibangun dengan ❤️ untuk kesehatan pergelangan tangan gamer Indonesia • <strong>MABAR v1.0</strong></sub>
</div>
