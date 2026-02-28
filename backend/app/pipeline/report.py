from datetime import datetime
from .scoring import verdict_from_score


def build_report(
    job_id: str,
    created_at: datetime,
    file_name: str,
    file_size: int,
    mime_type: str,
    sha256: str,
    phash: str,
    processing_time_ms: int,
    pipeline_version: str,
    model_versions: list[dict],
    deepfake_probability: float,
    synthetic_probability: float,
    face_count: int,
    per_face_scores: list[dict],
    forensic_signals: dict,
    exif_summary: dict,
    key_findings: list[str],
    weights: dict,
    thresholds: dict,
    notes: list[str],
    limitations: list[str],
    trust_score: float,
) -> dict:
    verdict, confidence = verdict_from_score(trust_score)
    return {
        "report_id": job_id,
        "created_at": created_at.isoformat(),
        "report_version": "1.0",
        "pipeline_version": pipeline_version,
        "file_name": file_name,
        "file_size": file_size,
        "mime_type": mime_type,
        "sha256": sha256,
        "phash": phash,
        "processing_time_ms": processing_time_ms,
        "model_versions": model_versions,
        "summary": {
            "trust_score": trust_score,
            "verdict": verdict,
            "confidence": confidence,
            "key_findings": key_findings,
        },
        "model_results": {
            "deepfake_probability": deepfake_probability,
            "synthetic_probability": synthetic_probability,
            "face_count": face_count,
            "per_face_scores": per_face_scores,
            "calibration_notes": "Lite-mode heuristics used for MVP. Calibrate with production models for deployment.",
        },
        "forensic_signals": {
            "exif_summary": exif_summary,
            "ela_stats": forensic_signals.get("ela", {}).get("evidence", {}),
            "noise_consistency_score": forensic_signals.get("noise", {}).get("signal_strength", 0.0),
            "resampling_score": forensic_signals.get("resampling", {}).get("signal_strength", 0.0),
            "splice_indicator_score": forensic_signals.get("splicing", {}).get("signal_strength", 0.0),
        },
        "evidence": {
            "weights": weights,
            "thresholds": thresholds,
            "notes": notes,
            "limitations": limitations,
        },
        "recommended_actions": [
            "Verify with original source",
            "Request higher-resolution file",
            "Cross-check with reverse image search",
        ],
    }
