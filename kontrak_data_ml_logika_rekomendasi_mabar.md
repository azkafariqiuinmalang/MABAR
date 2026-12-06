# DATA_CONTRACT.md — Skema Fitur ML, Validasi, & Logika Output

Dokumen ini menjadi sumber kebenaran tunggal (*single source of truth*) untuk kontrak data antara frontend, backend Python, dan model ANN **`model_ann_cts_gamer.keras`**.

---

## 1. Spesifikasi 8 Fitur Input (Urutan Mutlak)

Model dilatih dengan tepat **8 fitur numerik** dalam urutan indeks `0` hingga `7` berikut. **Jangan mengubah urutan atau nama kunci JSON.**

| Indeks | Nama Fitur (JSON Key) | Tipe | Min | Max | Step | Keterangan Skala UI |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| `0` | `durasi_main_jam_hari` | `float` | `0.5` | `12.0` | `0.1` | Rata-rata durasi main game per hari (jam) |
| `1` | `posisi_pergelangan_menekuk` | `int` | `1` | `5` | `1` | `1`: Selalu netral → `5`: Menekuk tajam |
| `2` | `frekuensi_jeda_istirahat` | `int` | `1` | `5` | `1` | `1`: Tidak pernah → `5`: Rutin tiap 30–60 mnt *(protektif)* |
| `3` | `nyeri_pergelangan_nprs` | `int` | `0` | `10` | `1` | `0`: Tidak nyeri, `1–3`: Ringan, `4–6`: Sedang, `7–10`: Berat |
| `4` | `kesemutan_atau_kebas` | `int` | `1` | `5` | `1` | `1`: Tidak pernah → `5`: Sangat sering/menetap |
| `5` | `gejala_memburuk_malam_hari` | `int` | `1` | `5` | `1` | `1`: Tidak pernah → `5`: Sangat sering terbangun |
| `6` | `penurunan_kekuatan_genggaman` | `int` | `1` | `5` | `1` | `1`: Normal/kuat → `5`: Sangat lemah |
| `7` | `tes_phalen_mandiri` | `int` | `0` | `1` | `1` | `0`: Negatif (tidak kesemutan), `1`: Positif (kesemutan) |

---

## 2. Pemetaan Output Model (Softmax 3 Kelas)

Output layer model adalah `Dense(3, activation='softmax')`:

| Indeks Kelas | Label Bahasa Indonesia | Warna Semantik (`DESIGN.md`) |
| :---: | :--- | :--- |
| `0` | `Rendah` | Mint Green (`#5CE08E` / Soft `#DCFCE7` / Teks `#15803D`) |
| `1` | `Sedang` | Warm Amber (`#FBD865` / Soft `#FEF3C7` / Teks `#B45309`) |
| `2` | `Tinggi` | Coral Red (`#F49062` / Soft `#FEE2E2` / Teks `#B91C1C`) |

---

## 3. Normalisasi Skor untuk Grafik Batang Profil 8 Faktor (UI)

Untuk menampilkan **Grafik Batang Profil 8 Faktor** (skala `0–100%` beban risiko per fitur) di dashboard tanpa membingungkan pengguna dengan angka negatif *z-score*, frontend dapat menghitung skor beban visual tiap fitur sebagai berikut:

* `durasi_main_jam_hari`: `(val / 12.0) * 100`
* `posisi_pergelangan_menekuk`: `((val - 1) / 4) * 100`
* `frekuensi_jeda_istirahat` *(dibalik karena sifatnya protektif)*: `((5 - val) / 4) * 100`
* `nyeri_pergelangan_nprs`: `(val / 10) * 100`
* `kesemutan_atau_kebas`: `((val - 1) / 4) * 100`
* `gejala_memburuk_malam_hari`: `((val - 1) / 4) * 100`
* `penurunan_kekuatan_genggaman`: `((val - 1) / 4) * 100`
* `tes_phalen_mandiri`: `val * 100`

> **Catatan:** Perhitungan ini **hanya untuk visualisasi grafik batang profil faktor** di UI. Input yang masuk ke model ANN tetap wajib melalui `scaler_cts.pkl` (`StandardScaler`) di backend Python.

---

## 4. Preset Skenario Demo Presentasi

Sediakan 3 preset berikut di frontend agar pengujian di hadapan dosen cepat dan konsisten:

| Nama Preset | `f0` | `f1` | `f2` | `f3` | `f4` | `f5` | `f6` | `f7` | Target Prediksi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Gamer Santai** | `2.0` | `2` | `4` | `1` | `1` | `1` | `1` | `0` | `Rendah (0)` |
| **Gamer Rutin** | `4.8` | `3` | `3` | `4` | `2` | `2` | `2` | `0` | `Sedang (1)` |
| **Pro / Hardcore** | `8.5` | `5` | `1` | `7` | `4` | `4` | `4` | `1` | `Tinggi (2)` |

---

## 5. Daftar Rekomendasi Ergonomi per Kelas

### Kelas `0` — Risiko Rendah
1. Pertahankan kebiasaan jeda istirahat dan peregangan ringan selama 3–5 menit setiap 45–60 menit bermain.
2. Jaga posisi pergelangan tangan tetap netral (tidak menekuk tajam saat memegang mouse atau ponsel).
3. Lakukan skrining ulang secara berkala apabila durasi latihan atau intensitas bermain meningkat.

### Kelas `1` — Risiko Sedang
1. Kurangi sesi bermain maraton tanpa jeda; terapkan istirahat wajib 5–10 menit setiap satu jam.
2. Mulai rutin lakukan peregangan *Prayer Stretch* dan *Tendon Gliding* sebelum serta sesudah bermain.
3. Evaluasi ergonomi meja, kursi, dan posisi genggaman, lalu pantau apakah muncul keluhan malam hari dalam 1–2 minggu ke depan.

### Kelas `2` — Risiko Tinggi
1. **Segera istirahatkan pergelangan tangan** dan kurangi beban aktivitas gaming intensif secara signifikan.
2. Pertimbangkan penggunaan penyangga pergelangan (*wrist splint*) terutama saat tidur malam untuk menjaga posisi netral.
3. **Disarankan berkonsultasi ke dokter atau fisioterapis** untuk pemeriksaan klinis saraf medianus lebih lanjut.