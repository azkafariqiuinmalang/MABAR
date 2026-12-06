# MABAR — Monitoring Awal Bahaya Aktivitas Repetitif

Platform web skrining dini risiko **Carpal Tunnel Syndrome (CTS)** berbasis **Artificial Neural Network (ANN)** untuk gamer Indonesia.

> **Penafian Medis:** MABAR adalah alat skrining dini dan edukasi ergonomi, **bukan** alat diagnosis medis pasti. Konsultasikan ke dokter atau fisioterapis jika keluhan menetap.

## Fitur Utama
1. **Skrining Dini CTS (8 Fitur Input):** Formulir 2 grup (*Kebiasaan & Ergonomi* dan *Gejala Fisik & Uji Mandiri*), dilengkapi 3 *Preset Demo* (*Gamer Santai*, *Gamer Rutin*, *Pro / Hardcore*), Kartu *Hero* risiko, *Donut Chart* probabilitas Softmax, *Rounded Bar Chart* profil 8 faktor, dan rekomendasi ergonomi personal.
2. **Riwayat Skrining Sesi:** Penyimpanan lokal (`localStorage`), 4 kartu statistik berpita warna, pencarian & *filter chips*, serta ekspor CSV (`POST /api/export-csv`).
3. **Panduan Tes Phalen 60 Detik & Peregangan:** Timer hitung mundur 60 detik interaktif yang dapat langsung menerapkan hasil (**Negatif/Positif**) ke form skrining, serta panduan 4 gerakan peregangan aman.
4. **Arsitektur & Transparansi Model ANN:** Metrik evaluasi (`286 record`, Akurasi `77,59%`, Macro F1 `77,28%`), diagram blok layer (`8 → 16 → Dropout 20% → 8 → 3`), dan tabel *Live StandardScaler (z-score)*.

## Struktur Proyek
```text
MABAR/
├── app.py                          # Server Flask & REST API endpoints
├── requirements.txt                # Dependensi Python
├── models/
│   ├── model_ann_cts_gamer.keras   # Model ANN terlatih
│   ├── scaler_cts.pkl              # StandardScaler terlatih
│   ├── scaler_params_cts.json      # Parameter & urutan mutlak 8 fitur
│   └── model_ann_cts_gamer.tflite  # Artefak TFLite
├── services/
│   ├── __init__.py
│   └── predictor.py                # Singleton CTSPredictor & validasi input
├── templates/
│   └── index.html                  # Soft-UI Bento Dashboard (4 tab)
└── static/
    ├── css/style.css               # Design tokens & custom styling
    └── js/app.js                   # Interaksi API, Chart.js, Timer, Riwayat
```

## Cara Menjalankan Secara Lokal

1. **Instal dependensi (jika belum terpasang):**
   ```bash
   pip install -r requirements.txt
   ```

2. **Jalankan server Flask:**
   ```bash
   python app.py
   ```

3. **Buka di browser:**
   Akses `http://127.0.0.1:5000`
