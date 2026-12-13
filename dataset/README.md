# Dataset MABAR — Skrining Dini Risiko CTS Gamer

Folder ini disediakan untuk menyimpan dataset pelatihan & pengujian model ANN **MABAR** (`286 record` bersih, `8 fitur input`, `3 kelas target`).

## Skema Kolom (Urutan Mutlak sesuai `scaler_params_cts.json`)

| Indeks | Nama Kolom | Tipe | Rentang | Mean (μ) | Scale (σ) |
| :---: | :--- | :---: | :---: | :---: | :---: |
| `0` | `durasi_main_jam_hari` | `float` | `0.5 – 12.0` | `4.5785` | `2.4453` |
| `1` | `posisi_pergelangan_menekuk` | `int` | `1 – 5` | `3.0526` | `1.0748` |
| `2` | `frekuensi_jeda_istirahat` | `int` | `1 – 5` *(protektif)* | `2.9298` | `1.1256` |
| `3` | `nyeri_pergelangan_nprs` | `int` | `0 – 10` | `3.2412` | `2.4724` |
| `4` | `kesemutan_atau_kebas` | `int` | `1 – 5` | `2.3377` | `0.9934` |
| `5` | `gejala_memburuk_malam_hari` | `int` | `1 – 5` | `2.2544` | `1.0786` |
| `6` | `penurunan_kekuatan_genggaman` | `int` | `1 – 5` | `2.2325` | `1.0693` |
| `7` | `tes_phalen_mandiri` | `int` | `0` / `1` | `0.3596` | `0.4799` |
| **Target** | `risiko_cts` | `int` | `0` = Rendah, `1` = Sedang, `2` = Tinggi | — | — |
