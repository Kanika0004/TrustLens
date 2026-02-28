import time
from datetime import datetime, timezone
import numpy as np
from PIL import Image
from .detectors import get_detectors
from .forensic.exif import extract_exif
from .forensic.ela import compute_ela
from .forensic.noise import noise_consistency
from .forensic.resampling import resampling_score
from .forensic.splicing import splicing_score
from .report import build_report
from .scoring import compute_trust_score


def run_pipeline(
    job_id: str,
    file_path: str,
    file_name: str,
    file_size: int,
    mime_type: str,
    sha256: str,
    phash: str,
    source_url: str | None,
    user_notes: str | None,
    pipeline_version: str,
) -> dict:
    start = time.time()
    image = Image.open(file_path).convert("RGB")
    exif_summary, exif_anomalies, metadata_risk = extract_exif(image)
    detectors = get_detectors()
    face_detector = detectors["face_detector"]
    faces_result = face_detector.run(image)
    faces = faces_result.get("faces", [])
    per_face_scores = []
    face_probs = []
    face_detector_model = detectors["face_manipulation"]
    for (x, y, w, h) in faces:
        face_crop = image.crop((x, y, x + w, y + h))
        face_result = face_detector_model.run(face_crop)
        face_probs.append(face_result["probability"])
        per_face_scores.append(
            {
                "bounding_box": {"x": x, "y": y, "w": w, "h": h},
                "score": face_result["probability"],
                "confidence": face_result["confidence"],
            }
        )
    deepfake_probability = float(np.max(face_probs)) if face_probs else 0.0
    synthetic_detector = detectors["synthetic_detector"]
    synthetic_result = synthetic_detector.run(image)
    synthetic_probability = synthetic_result["probability"]
    ela_result = compute_ela(image)
    noise_result = noise_consistency(image)
    resampling_result = resampling_score(image)
    splicing_result = splicing_score(image)
    forensic_signals = {
        "ela": ela_result,
        "noise": noise_result,
        "resampling": resampling_result,
        "splicing": splicing_result,
    }
    model_risk = min(1.0, (deepfake_probability + synthetic_probability) / 2.0)
    forensic_risk = min(
        1.0,
        (
            ela_result["signal_strength"]
            + noise_result["signal_strength"]
            + resampling_result["signal_strength"]
            + splicing_result["signal_strength"]
        )
        / 4.0,
    )
    trust_score, weight_info = compute_trust_score(model_risk, forensic_risk, metadata_risk)
    findings = []
    if deepfake_probability > 0.6:
        findings.append("Face manipulation probability elevated")
    if synthetic_probability > 0.6:
        findings.append("Synthetic image likelihood elevated")
    if ela_result["signal_strength"] > 0.6:
        findings.append("Compression artifacts suggest editing")
    if noise_result["signal_strength"] > 0.6:
        findings.append("Noise pattern inconsistency detected")
    if exif_anomalies:
        findings.append("Metadata anomalies present")
    while len(findings) < 3:
        findings.append("No dominant anomalies identified")
    thresholds = {
        "deepfake_flag": 0.6,
        "synthetic_flag": 0.6,
        "forensic_flag": 0.6,
    }
    notes = []
    if source_url:
        notes.append(f"Source URL provided: {source_url}")
    if user_notes:
        notes.append(f"User notes: {user_notes}")
    limitations = []
    if not faces:
        limitations.append("No face detected, face manipulation model not applied")
    created_at = datetime.now(timezone.utc)
    processing_time_ms = int((time.time() - start) * 1000)
    report = build_report(
        job_id=job_id,
        created_at=created_at,
        file_name=file_name,
        file_size=file_size,
        mime_type=mime_type,
        sha256=sha256,
        phash=phash,
        processing_time_ms=processing_time_ms,
        pipeline_version=pipeline_version,
        model_versions=[
            {"name": face_detector.name, "version": face_detector.version},
            {"name": face_detector_model.name, "version": face_detector_model.version},
            {"name": synthetic_detector.name, "version": synthetic_detector.version},
        ],
        deepfake_probability=deepfake_probability,
        synthetic_probability=synthetic_probability,
        face_count=len(faces),
        per_face_scores=per_face_scores,
        forensic_signals=forensic_signals,
        exif_summary=exif_summary,
        key_findings=findings[:6],
        weights=weight_info["weights"],
        thresholds=thresholds,
        notes=notes,
        limitations=limitations,
        trust_score=trust_score,
    )
    return report
