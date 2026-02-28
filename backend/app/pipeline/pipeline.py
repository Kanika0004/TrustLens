import time
from datetime import datetime, timezone
import numpy as np
from PIL import Image, ImageOps
from ..core.config import get_settings
from .detectors import get_detectors
from .forensic.exif import extract_exif
from .forensic.ela import compute_ela
from .forensic.noise import noise_consistency
from .forensic.resampling import resampling_score
from .forensic.splicing import splicing_score
from .forensic.compression import compression_artifact_score
from .forensic.sharpness import sharpness_variance_score
from .forensic.provenance import detect_provenance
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
    progress_callback=None,
) -> dict:
    start = time.time()
    settings = get_settings()
    image = Image.open(file_path)
    image = ImageOps.exif_transpose(image).convert("RGB")
    if progress_callback:
        progress_callback(25, "Extracting metadata")
    exif_summary, exif_anomalies, metadata_risk, metadata_completeness = extract_exif(image)
    provenance = detect_provenance(file_path, exif_summary)
    normalized = image.resize((256, 256))
    per_face_scores = []
    face_probs = []
    if settings.enable_models:
        detectors = get_detectors()
        face_detector = detectors["face_detector"]
        if progress_callback:
            progress_callback(40, "Running face detection")
        faces_result = face_detector.predict(normalized)
        faces = faces_result.get("faces", [])
        face_detector_model = detectors["face_manipulation"]
        for (x, y, w, h) in faces:
            face_crop = normalized.crop((x, y, x + w, y + h))
            face_result = face_detector_model.predict(face_crop)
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
        if progress_callback:
            progress_callback(55, "Running synthetic image detector")
        synthetic_result = synthetic_detector.predict(normalized)
        synthetic_probability = synthetic_result["probability"]
    else:
        faces = []
        deepfake_probability = 0.0
        synthetic_probability = 0.0
    if settings.enable_forensics:
        if progress_callback:
            progress_callback(70, "Running forensic checks")
        ela_result = compute_ela(image)
        noise_result = noise_consistency(image)
        resampling_result = resampling_score(image)
        splicing_result = splicing_score(image) if settings.enable_splicing else {"signal_strength": 0.0}
        compression_result = compression_artifact_score(image)
        sharpness_result = sharpness_variance_score(image)
    else:
        ela_result = {"signal_strength": 0.0}
        noise_result = {"signal_strength": 0.0}
        resampling_result = {"signal_strength": 0.0}
        splicing_result = {"signal_strength": 0.0}
        compression_result = {"signal_strength": 0.0}
        sharpness_result = {"signal_strength": 0.0}
    forensic_signals = {
        "ela": ela_result,
        "noise": noise_result,
        "resampling": resampling_result,
        "splicing": splicing_result,
        "compression": compression_result,
        "sharpness": sharpness_result,
    }
    model_risk = min(1.0, (deepfake_probability + synthetic_probability) / 2.0)
    forensic_risk = min(
        1.0,
        (
            ela_result["signal_strength"]
            + noise_result["signal_strength"]
            + resampling_result["signal_strength"]
            + splicing_result["signal_strength"]
            + compression_result["signal_strength"]
            + sharpness_result["signal_strength"]
        )
        / 6.0,
    )
    trust_score, weight_info = compute_trust_score(
        model_risk,
        forensic_risk,
        metadata_risk,
        provenance_score=0.2 if provenance["provenance_status"] == "present" else 0.0,
    )
    findings = []
    if deepfake_probability > 0.6:
        findings.append("Face manipulation probability elevated")
    if synthetic_probability > 0.6:
        findings.append("Synthetic image likelihood elevated")
    if ela_result["signal_strength"] > 0.6:
        findings.append("Compression artifacts suggest editing")
    if noise_result["signal_strength"] > 0.6:
        findings.append("Noise pattern inconsistency detected")
    if compression_result["signal_strength"] > 0.6:
        findings.append("Compression grid inconsistencies detected")
    if sharpness_result["signal_strength"] > 0.6:
        findings.append("Sharpness variance suggests localized edits")
    if exif_anomalies:
        findings.append("Metadata anomalies present")
    if provenance["provenance_status"] == "present":
        findings.append("Provenance markers detected")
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
    if not settings.enable_models:
        limitations.append("AI detector stage disabled; relying on forensic signals")
    if not settings.enable_forensics:
        limitations.append("Forensic stage disabled; relying on AI signals")
    created_at = datetime.now(timezone.utc)
    processing_time_ms = int((time.time() - start) * 1000)
    if progress_callback:
        progress_callback(90, "Generating report")
    if settings.enable_models:
        model_versions = [
            {"name": face_detector.name, "version": face_detector.version},
            {"name": face_detector_model.name, "version": face_detector_model.version},
            {"name": synthetic_detector.name, "version": synthetic_detector.version},
        ]
    else:
        model_versions = []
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
        image_properties={
            "width": image.width,
            "height": image.height,
            "color_mode": image.mode,
            "format": image.format,
            "metadata_completeness": metadata_completeness,
        },
        model_versions=model_versions,
        deepfake_probability=deepfake_probability,
        synthetic_probability=synthetic_probability,
        face_count=len(faces),
        per_face_scores=per_face_scores,
        forensic_signals=forensic_signals,
        exif_summary=exif_summary,
        provenance=provenance,
        key_findings=findings[:6],
        weights=weight_info["weights"],
        contributions=weight_info["contributions"],
        thresholds=thresholds,
        notes=notes,
        limitations=limitations,
        trust_score=trust_score,
    )
    return report
