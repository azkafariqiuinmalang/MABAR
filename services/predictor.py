"""ML inference service for MABAR (Monitoring Awal Bahaya Aktivitas Repetitif).

Loads the pre-trained Keras ANN model and scikit-learn StandardScaler once
(singleton pattern), validates all 8 input features strictly against
DATA_CONTRACT.md, and performs real Softmax inference.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import joblib
import numpy as np
import pandas as pd
import tensorflow as tf


class ValidationError(ValueError):
    """Raised when input payload violates DATA_CONTRACT.md constraints."""


# Urutan mutlak 8 fitur sesuai scaler_params_cts.json & DATA_CONTRACT.md (indeks 0..7)
FEATURE_SPECS: list[dict[str, Any]] = [
    {
        "index": 0,
        "name": "durasi_main_jam_hari",
        "label": "Durasi Main/Hari (Jam)",
        "short_label": "Durasi Main",
        "type": "float",
        "min": 0.5,
        "max": 12.0,
        "step": 0.1,
        "unit": "jam/hari",
        "protective": False,
        "description": "Rata-rata durasi main game per hari (jam)",
    },
    {
        "index": 1,
        "name": "posisi_pergelangan_menekuk",
        "label": "Posisi Pergelangan Menekuk",
        "short_label": "Tekuk Tangan",
        "type": "int",
        "min": 1,
        "max": 5,
        "step": 1,
        "unit": "skala 1-5",
        "protective": False,
        "description": "1: Selalu netral -> 5: Menekuk tajam",
    },
    {
        "index": 2,
        "name": "frekuensi_jeda_istirahat",
        "label": "Frekuensi Jeda Istirahat",
        "short_label": "Jeda Istirahat",
        "type": "int",
        "min": 1,
        "max": 5,
        "step": 1,
        "unit": "skala 1-5",
        "protective": True,
        "description": "1: Tidak pernah -> 5: Rutin tiap 30-60 mnt (protektif)",
    },
    {
        "index": 3,
        "name": "nyeri_pergelangan_nprs",
        "label": "Nyeri Pergelangan (NPRS)",
        "short_label": "Nyeri NPRS",
        "type": "int",
        "min": 0,
        "max": 10,
        "step": 1,
        "unit": "skala 0-10",
        "protective": False,
        "description": "0: Tidak nyeri, 1-3: Ringan, 4-6: Sedang, 7-10: Berat",
    },
    {
        "index": 4,
        "name": "kesemutan_atau_kebas",
        "label": "Kesemutan atau Kebas",
        "short_label": "Kesemutan",
        "type": "int",
        "min": 1,
        "max": 5,
        "step": 1,
        "unit": "skala 1-5",
        "protective": False,
        "description": "1: Tidak pernah -> 5: Sangat sering/menetap",
    },
    {
        "index": 5,
        "name": "gejala_memburuk_malam_hari",
        "label": "Gejala Memburuk Malam Hari",
        "short_label": "Gejala Malam",
        "type": "int",
        "min": 1,
        "max": 5,
        "step": 1,
        "unit": "skala 1-5",
        "protective": False,
        "description": "1: Tidak pernah -> 5: Sangat sering terbangun",
    },
    {
        "index": 6,
        "name": "penurunan_kekuatan_genggaman",
        "label": "Penurunan Kekuatan Genggaman",
        "short_label": "Genggaman",
        "type": "int",
        "min": 1,
        "max": 5,
        "step": 1,
        "unit": "skala 1-5",
        "protective": False,
        "description": "1: Normal/kuat -> 5: Sangat lemah",
    },
    {
        "index": 7,
        "name": "tes_phalen_mandiri",
        "label": "Tes Phalen Mandiri (60 dtk)",
        "short_label": "Tes Phalen",
        "type": "int",
        "min": 0,
        "max": 1,
        "step": 1,
        "unit": "0=Neg, 1=Pos",
        "protective": False,
        "description": "0: Negatif (tidak kesemutan), 1: Positif (kesemutan)",
    },
]

FEATURE_NAMES: list[str] = [spec["name"] for spec in FEATURE_SPECS]
CLASS_NAMES: list[str] = ["Rendah", "Sedang", "Tinggi"]

RECOMMENDATIONS: dict[int, list[str]] = {
    0: [
        "Pertahankan kebiasaan jeda istirahat dan peregangan ringan selama 3–5 menit setiap 45–60 menit bermain.",
        "Jaga posisi pergelangan tangan tetap netral (tidak menekuk tajam saat memegang mouse atau ponsel).",
        "Lakukan skrining ulang secara berkala apabila durasi latihan atau intensitas bermain meningkat.",
    ],
    1: [
        "Kurangi sesi bermain maraton tanpa jeda; terapkan istirahat wajib 5–10 menit setiap satu jam.",
        "Mulai rutin lakukan peregangan Prayer Stretch dan Tendon Gliding sebelum serta sesudah bermain.",
        "Evaluasi ergonomi meja, kursi, dan posisi genggaman, lalu pantau apakah muncul keluhan malam hari dalam 1–2 minggu ke depan.",
    ],
    2: [
        "Segera istirahatkan pergelangan tangan dan kurangi beban aktivitas gaming intensif secara signifikan.",
        "Pertimbangkan penggunaan penyangga pergelangan (wrist splint) terutama saat tidur malam untuk menjaga posisi netral.",
        "Disarankan berkonsultasi ke dokter atau fisioterapis untuk pemeriksaan klinis saraf medianus lebih lanjut.",
    ],
}

DEMO_PRESETS: dict[str, dict[str, Any]] = {
    "santai": {
        "name": "Gamer Santai",
        "target_label": "Rendah",
        "values": {
            "durasi_main_jam_hari": 2.0,
            "posisi_pergelangan_menekuk": 2,
            "frekuensi_jeda_istirahat": 4,
            "nyeri_pergelangan_nprs": 1,
            "kesemutan_atau_kebas": 1,
            "gejala_memburuk_malam_hari": 1,
            "penurunan_kekuatan_genggaman": 1,
            "tes_phalen_mandiri": 0,
        },
    },
    "rutin": {
        "name": "Gamer Rutin",
        "target_label": "Sedang",
        "values": {
            "durasi_main_jam_hari": 4.8,
            "posisi_pergelangan_menekuk": 3,
            "frekuensi_jeda_istirahat": 3,
            "nyeri_pergelangan_nprs": 4,
            "kesemutan_atau_kebas": 2,
            "gejala_memburuk_malam_hari": 2,
            "penurunan_kekuatan_genggaman": 2,
            "tes_phalen_mandiri": 0,
        },
    },
    "hardcore": {
        "name": "Pro / Hardcore",
        "target_label": "Tinggi",
        "values": {
            "durasi_main_jam_hari": 8.5,
            "posisi_pergelangan_menekuk": 5,
            "frekuensi_jeda_istirahat": 1,
            "nyeri_pergelangan_nprs": 7,
            "kesemutan_atau_kebas": 4,
            "gejala_memburuk_malam_hari": 4,
            "penurunan_kekuatan_genggaman": 4,
            "tes_phalen_mandiri": 1,
        },
    },
}


class CTSPredictor:
    """Singleton-ready ANN predictor for CTS risk screening."""

    def __init__(self, models_dir: str | Path | None = None) -> None:
        base_dir = Path(__file__).resolve().parent.parent
        self.models_dir = Path(models_dir) if models_dir else base_dir / "models"
        self.model_path = self.models_dir / "model_ann_cts_gamer.keras"
        self.scaler_path = self.models_dir / "scaler_cts.pkl"
        self.params_path = self.models_dir / "scaler_params_cts.json"

        self._validate_artifact_files()

        self.model = tf.keras.models.load_model(str(self.model_path))
        self.scaler = joblib.load(str(self.scaler_path))

        self.scaler_params: dict[str, Any] = {}
        if self.params_path.exists():
            with self.params_path.open("r", encoding="utf-8") as fh:
                self.scaler_params = json.load(fh)

        self._verify_feature_alignment()
        self.layer_summary = self._extract_layer_summary()

    def _validate_artifact_files(self) -> None:
        missing: list[str] = []
        if not self.model_path.exists():
            missing.append(str(self.model_path))
        if not self.scaler_path.exists():
            missing.append(str(self.scaler_path))

        if missing:
            missing_list = "\n  - ".join(missing)
            raise FileNotFoundError(
                "Artefak model ANN MABAR tidak ditemukan:\n"
                f"  - {missing_list}\n"
                "Pastikan file hasil training 'model_ann_cts_gamer.keras' dan 'scaler_cts.pkl' "
                f"berada di direktori '{self.models_dir}' sebelum menjalankan server Flask."
            )

    def _verify_feature_alignment(self) -> None:
        json_features = self.scaler_params.get("feature_names")
        if json_features and list(json_features) != FEATURE_NAMES:
            raise RuntimeError(
                "Urutan fitur di scaler_params_cts.json tidak sesuai dengan DATA_CONTRACT.md: "
                f"{json_features} != {FEATURE_NAMES}"
            )

        if hasattr(self.scaler, "feature_names_in_"):
            scaler_features = list(self.scaler.feature_names_in_)
            if scaler_features != FEATURE_NAMES:
                raise RuntimeError(
                    "Urutan fitur di scaler_cts.pkl tidak sesuai dengan DATA_CONTRACT.md: "
                    f"{scaler_features} != {FEATURE_NAMES}"
                )

    def _extract_layer_summary(self) -> list[dict[str, Any]]:
        layers_info: list[dict[str, Any]] = []
        for layer in self.model.layers:
            cfg = layer.get_config()
            info: dict[str, Any] = {
                "name": layer.name,
                "class_name": layer.__class__.__name__,
                "params": int(layer.count_params()),
            }
            if "units" in cfg:
                info["units"] = int(cfg["units"])
            if "activation" in cfg:
                info["activation"] = str(cfg["activation"])
            if "rate" in cfg:
                info["rate"] = float(cfg["rate"])
            layers_info.append(info)
        return layers_info

    def validate_payload(self, payload: Any) -> dict[str, float | int]:
        """Validate all 8 features strictly according to DATA_CONTRACT.md."""
        if not isinstance(payload, dict):
            raise ValidationError(
                "Payload permintaan harus berupa objek JSON yang valid."
            )

        validated: dict[str, float | int] = {}

        for spec in FEATURE_SPECS:
            name = spec["name"]
            if name not in payload or payload[name] is None:
                raise ValidationError(
                    f"Field '{name}' wajib diisi dan tidak boleh kosong."
                )

            raw_val = payload[name]

            # Reject booleans and strings strictly (bool is a subclass of int in Python)
            if isinstance(raw_val, bool) or not isinstance(raw_val, (int, float)):
                raise ValidationError(
                    f"Nilai '{name}' harus berupa angka valid (bukan teks atau boolean)."
                )

            numeric_val = float(raw_val)
            if math.isnan(numeric_val) or math.isinf(numeric_val):
                raise ValidationError(
                    f"Nilai '{name}' tidak valid (NaN atau Infinity tidak diperbolehkan)."
                )

            if spec["type"] == "int":
                if not numeric_val.is_integer():
                    raise ValidationError(
                        f"Nilai '{name}' harus berupa bilangan bulat antara {spec['min']} hingga {spec['max']}."
                    )
                typed_val: float | int = int(numeric_val)
            else:
                typed_val = round(numeric_val, 2)

            if typed_val < spec["min"] or typed_val > spec["max"]:
                raise ValidationError(
                    f"Nilai '{name}' harus berada di rentang {spec['min']} hingga {spec['max']}."
                )

            validated[name] = typed_val

        return validated

    def _scale_inputs(self, validated: dict[str, float | int]) -> np.ndarray:
        ordered_values = [validated[name] for name in FEATURE_NAMES]
        if hasattr(self.scaler, "feature_names_in_"):
            frame = pd.DataFrame([ordered_values], columns=FEATURE_NAMES)
            scaled = self.scaler.transform(frame)
        else:
            arr = np.array([ordered_values], dtype=np.float64)
            scaled = self.scaler.transform(arr)
        return np.asarray(scaled, dtype=np.float32)

    @staticmethod
    def _format_probabilities(probs: np.ndarray) -> tuple[dict[str, float], int]:
        predicted_class = int(np.argmax(probs))
        rounded = [round(float(p) * 100.0, 2) for p in probs]
        residual = round(100.0 - sum(rounded), 2)
        if abs(residual) <= 0.05:
            rounded[predicted_class] = round(rounded[predicted_class] + residual, 2)

        probabilities = {
            CLASS_NAMES[i]: rounded[i] for i in range(len(CLASS_NAMES))
        }
        return probabilities, predicted_class

    def predict(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Run full StandardScaler normalization and Keras ANN prediction."""
        validated = self.validate_payload(payload)
        x_scaled = self._scale_inputs(validated)

        raw_probs = self.model.predict(x_scaled, verbose=0)[0]
        probabilities, predicted_class = self._format_probabilities(raw_probs)
        predicted_label = CLASS_NAMES[predicted_class]
        confidence = probabilities[predicted_label]

        means = self.scaler.mean_
        scales = self.scaler.scale_

        scaled_features: list[dict[str, Any]] = []
        for idx, spec in enumerate(FEATURE_SPECS):
            name = spec["name"]
            scaled_features.append(
                {
                    "name": name,
                    "label": spec["label"],
                    "raw": validated[name],
                    "mean": round(float(means[idx]), 4),
                    "scale": round(float(scales[idx]), 4),
                    "z_score": round(float(x_scaled[0][idx]), 4),
                }
            )

        return {
            "status": "success",
            "predicted_class": predicted_class,
            "predicted_label": predicted_label,
            "confidence": confidence,
            "probabilities": probabilities,
            "scaled_features": scaled_features,
            "recommendations": RECOMMENDATIONS[predicted_class],
            "inputs": validated,
        }

    def get_model_info(self) -> dict[str, Any]:
        """Return model architecture, feature specs, scaler parameters, and metrics."""
        means = self.scaler.mean_
        scales = self.scaler.scale_

        feature_details = []
        for idx, spec in enumerate(FEATURE_SPECS):
            feature_details.append(
                {
                    **spec,
                    "mean": round(float(means[idx]), 4),
                    "scale": round(float(scales[idx]), 4),
                }
            )

        return {
            "status": "success",
            "model_name": "MABAR ANN CTS Risk Classifier",
            "version": "1.0",
            "artifacts": {
                "model": "models/model_ann_cts_gamer.keras",
                "scaler": "models/scaler_cts.pkl",
                "scaler_params": "models/scaler_params_cts.json",
            },
            "architecture": {
                "summary": "8 → 16 (ReLU) → Dropout (20%) → 8 (ReLU) → 3 (Softmax)",
                "input_dim": 8,
                "output_dim": 3,
                "total_params": int(self.model.count_params()),
                "layers": self.layer_summary,
            },
            "dataset_summary": {
                "clean_records": 286,
                "features_count": 8,
                "classes_count": 3,
                "class_names": CLASS_NAMES,
                "preprocessing": "StandardScaler (z-score normalization)",
            },
            "metrics": {
                "accuracy": 77.59,
                "macro_f1": 77.28,
            },
            "feature_names": FEATURE_NAMES,
            "feature_specs": feature_details,
            "presets": DEMO_PRESETS,
        }


_predictor_instance: CTSPredictor | None = None


def get_predictor() -> CTSPredictor:
    """Return the process-wide singleton CTSPredictor instance."""
    global _predictor_instance
    if _predictor_instance is None:
        _predictor_instance = CTSPredictor()
    return _predictor_instance
