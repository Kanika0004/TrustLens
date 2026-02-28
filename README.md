# TrustLens – Content Authenticity Verifier

TrustLens is an MVP web app that verifies image authenticity using an ensemble-style detection pipeline, classical forensic checks, and a transparent scoring model. The backend is FastAPI + SQLAlchemy with optional Celery workers and Redis for async processing.

## Structure

- frontend: React UI in src
- backend: FastAPI app in backend/app
- sample_images: minimal demo assets in sample_images

## Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Environment variables

- DATABASE_URL (default sqlite:///./trustlens.db)
- UPLOAD_DIR (default ./uploads)
- CORS_ORIGINS (default http://localhost:5173)
- RATE_LIMIT_PER_MINUTE (default 30)
- FILE_TTL_HOURS (default 24)
- CELERY_ENABLED (default false)
- CELERY_BROKER_URL
- CELERY_RESULT_BACKEND
- LITE_MODE (default false)
- ENABLE_PROVENANCE (default true)
- ENABLE_FORENSICS (default true)
- ENABLE_MODELS (default true)
- ENABLE_SPLICING (default true)

## Docker Compose

```bash
docker compose up --build
```

## API Endpoints

- POST /api/v1/verify/image
- GET /api/v1/verify/status/{job_id}
- GET /api/v1/verify/report/{job_id}
- POST /api/v1/analyze
- GET /api/v1/analyze/{job_id}/status
- GET /api/v1/analyze/{job_id}/result
- GET /api/v1/history
- GET /api/v1/history/{id}

## Example Verify Response

```json
{
  "report_id": "ad2a9d86-8cfe-4b56-bf8b-3d3b2e1c01e6",
  "created_at": "2026-02-28T12:45:10.120000+00:00",
  "report_version": "1.0",
  "pipeline_version": "1.0-mvp",
  "file_name": "sample.ppm",
  "file_size": 58,
  "mime_type": "image/ppm",
  "sha256": "a1d9d9bf4cc0fd1d1a13dfc0de7e184d1fb1df8962fa31c1b7a1e03e0f3e7b0a",
  "phash": "f0f0f0f0f0f0f0f0",
  "processing_time_ms": 182,
  "image_properties": {
    "width": 512,
    "height": 512,
    "color_mode": "RGB",
    "format": "PNG",
    "metadata_completeness": 0.0
  },
  "model_versions": [
    { "name": "opencv-haar-face-detector", "version": "4.x" },
    { "name": "heuristic-face-manipulation", "version": "1.0-lite" },
    { "name": "heuristic-synthetic-detector", "version": "1.0-lite" }
  ],
  "summary": {
    "trust_score": 76.4,
    "verdict": "Likely Authentic (Moderate Confidence)",
    "confidence": "medium",
    "key_findings": [
      "Noise pattern inconsistency detected",
      "Metadata anomalies present",
      "No dominant anomalies identified"
    ]
  },
  "model_results": {
    "deepfake_probability": 0.12,
    "synthetic_probability": 0.33,
    "face_count": 0,
    "per_face_scores": [],
    "calibration_notes": "Lite-mode heuristics used for MVP. Calibrate with production models for deployment."
  },
  "forensic_signals": {
    "exif_summary": {
      "camera_make": null,
      "camera_model": null,
      "software": null,
      "date_time": null,
      "gps_present": false
    },
    "provenance": { "provenance_status": "absent", "notes": ["No provenance markers detected"] },
    "ela": { "signal_strength": 0.12, "finding": "compression artifacts analyzed", "evidence": { "quality": 90 } },
    "compression": { "signal_strength": 0.08, "finding": "jpeg block artifact consistency check" },
    "noise": { "signal_strength": 0.42, "finding": "noise residual consistency check" },
    "resampling": { "signal_strength": 0.11, "finding": "resampling periodicity check" },
    "splicing": { "signal_strength": 0.07, "finding": "copy-move/splicing hint check" },
    "sharpness": { "signal_strength": 0.15, "finding": "local sharpness variance check" }
  },
  "evidence": {
    "weights": { "model": 0.5, "forensic": 0.3, "metadata": 0.2 },
    "contributions": { "model": 0.1, "forensic": 0.05, "metadata": 0.02, "provenance": -0.01 },
    "thresholds": { "deepfake_flag": 0.6, "synthetic_flag": 0.6, "forensic_flag": 0.6 },
    "notes": [],
    "limitations": ["No face detected, face manipulation model not applied"]
  },
  "artifacts": {
    "ela_heatmap_path": null,
    "compression_map_path": null
  },
  "recommended_actions": [
    "Verify with original source",
    "Request higher-resolution file",
    "Cross-check with reverse image search"
  ],
  "signed_by": "TrustLens Secure Enclave"
}
```

## Model Plug-in Instructions

1. Add a new detector in backend/app/pipeline/detectors
2. Implement name, version, and run(image) -> dict with probability, confidence, features
3. Register it in backend/app/pipeline/detectors/__init__.py
4. Update backend/app/pipeline/pipeline.py to use the new detector and include it in model_versions

## Frontend

```bash
npm install
npm run dev
```
