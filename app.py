"""Flask entry point for MABAR (Monitoring Awal Bahaya Aktivitas Repetitif).

Serves the Soft-UI Bento Dashboard and exposes REST API endpoints for real
TensorFlow/Keras ANN inference, model transparency metadata, and CSV export.
"""

from __future__ import annotations

import csv
import io
import os
from datetime import datetime
from pathlib import Path
from typing import Any

from flask import Flask, Response, jsonify, render_template, request
from werkzeug.exceptions import HTTPException

from services.predictor import ValidationError, get_predictor

BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static"),
)
app.config["JSON_SORT_KEYS"] = False
app.config["TEMPLATES_AUTO_RELOAD"] = True

# Inisialisasi singleton predictor satu kali saat aplikasi startup
predictor = get_predictor()


@app.route("/", methods=["GET"])
def index() -> str:
    """Render halaman utama Bento Dashboard MABAR (4 tab terintegrasi)."""
    return render_template("index.html")


@app.route("/api/predict", methods=["POST"])
def api_predict() -> tuple[Response, int] | Response:
    """Jalankan validasi, normalisasi StandardScaler, dan inferensi model ANN."""
    payload = request.get_json(silent=True)
    if payload is None:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Body permintaan harus berformat JSON dengan header Content-Type: application/json.",
                }
            ),
            400,
        )

    try:
        result = predictor.predict(payload)
        return jsonify(result), 200
    except ValidationError as exc:
        return jsonify({"status": "error", "message": str(exc)}), 400
    except Exception as exc:  # pragma: no cover - defensive fallback
        app.logger.exception("Gagal menjalankan inferensi ANN: %s", exc)
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Terjadi kesalahan internal saat memproses prediksi model ANN.",
                }
            ),
            500,
        )


@app.route("/api/model-info", methods=["GET"])
def api_model_info() -> tuple[Response, int]:
    """Kembalikan metadata arsitektur model ANN, fitur, dan metrik evaluasi."""
    try:
        return jsonify(predictor.get_model_info()), 200
    except Exception as exc:  # pragma: no cover
        app.logger.exception("Gagal memuat info model: %s", exc)
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Gagal mengambil metadata model ANN.",
                }
            ),
            500,
        )


@app.route("/api/export-csv", methods=["POST"])
def api_export_csv() -> Response | tuple[Response, int]:
    """Ekspor riwayat skrining sesi dari frontend menjadi file CSV siap unduh."""
    payload = request.get_json(silent=True)
    if payload is None:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Data riwayat harus dikirim dalam format JSON.",
                }
            ),
            400,
        )

    records: Any = payload.get("history") if isinstance(payload, dict) else payload
    if not isinstance(records, list) or len(records) == 0:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Riwayat skrining kosong. Lakukan minimal satu skrining sebelum ekspor CSV.",
                }
            ),
            400,
        )

    output = io.StringIO()
    # UTF-8 BOM agar Microsoft Excel membaca karakter Bahasa Indonesia dengan benar
    output.write("\ufeff")

    fieldnames = [
        "ID Sesi",
        "Waktu",
        "Durasi Main (Jam/Hari)",
        "Posisi Pergelangan Menekuk (1-5)",
        "Frekuensi Jeda Istirahat (1-5)",
        "Nyeri Pergelangan NPRS (0-10)",
        "Kesemutan / Kebas (1-5)",
        "Gejala Memburuk Malam Hari (1-5)",
        "Penurunan Kekuatan Genggaman (1-5)",
        "Tes Phalen Mandiri",
        "Probabilitas Rendah (%)",
        "Probabilitas Sedang (%)",
        "Probabilitas Tinggi (%)",
        "Keyakinan (%)",
        "Status Risiko",
    ]

    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()

    for idx, item in enumerate(records, start=1):
        if not isinstance(item, dict):
            continue
        inputs = item.get("inputs") if isinstance(item.get("inputs"), dict) else {}
        probs = (
            item.get("probabilities")
            if isinstance(item.get("probabilities"), dict)
            else {}
        )
        phalen_val = inputs.get("tes_phalen_mandiri", item.get("tes_phalen_mandiri", 0))
        phalen_text = "Positif (1)" if int(phalen_val) == 1 else "Negatif (0)"

        writer.writerow(
            {
                "ID Sesi": item.get("id", f"MBR-{idx:03d}"),
                "Waktu": item.get("timestamp", ""),
                "Durasi Main (Jam/Hari)": inputs.get(
                    "durasi_main_jam_hari", item.get("durasi_main_jam_hari", "")
                ),
                "Posisi Pergelangan Menekuk (1-5)": inputs.get(
                    "posisi_pergelangan_menekuk", ""
                ),
                "Frekuensi Jeda Istirahat (1-5)": inputs.get(
                    "frekuensi_jeda_istirahat", ""
                ),
                "Nyeri Pergelangan NPRS (0-10)": inputs.get(
                    "nyeri_pergelangan_nprs", item.get("nyeri_pergelangan_nprs", "")
                ),
                "Kesemutan / Kebas (1-5)": inputs.get("kesemutan_atau_kebas", ""),
                "Gejala Memburuk Malam Hari (1-5)": inputs.get(
                    "gejala_memburuk_malam_hari", ""
                ),
                "Penurunan Kekuatan Genggaman (1-5)": inputs.get(
                    "penurunan_kekuatan_genggaman", ""
                ),
                "Tes Phalen Mandiri": phalen_text,
                "Probabilitas Rendah (%)": probs.get("Rendah", ""),
                "Probabilitas Sedang (%)": probs.get("Sedang", ""),
                "Probabilitas Tinggi (%)": probs.get("Tinggi", ""),
                "Keyakinan (%)": item.get("confidence", ""),
                "Status Risiko": item.get("predicted_label", ""),
            }
        )

    csv_content = output.getvalue()
    output.close()

    filename = f"riwayat_skrining_mabar_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        csv_content,
        status=200,
        mimetype="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.errorhandler(HTTPException)
def handle_http_exception(err: HTTPException) -> tuple[Response, int]:
    """Kembalikan error HTTP dalam format JSON untuk route /api/*."""
    if request.path.startswith("/api/"):
        return (
            jsonify(
                {
                    "status": "error",
                    "message": err.description or "Permintaan tidak valid.",
                }
            ),
            err.code or 500,
        )
    return err  # type: ignore[return-value]


if __name__ == "__main__":
    host = os.environ.get("MABAR_HOST", "127.0.0.1")
    port = int(os.environ.get("MABAR_PORT", "5000"))
    debug = os.environ.get("MABAR_DEBUG", "false").lower() == "true"
    print(f"MABAR ANN Server berjalan di http://{host}:{port}")
    app.run(host=host, port=port, debug=debug)
