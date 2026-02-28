from datetime import datetime, timezone
from app.pipeline.report import build_report


def test_report_format_contains_required_sections():
    report = build_report(
        job_id="test-id",
        created_at=datetime.now(timezone.utc),
        file_name="image.png",
        file_size=1234,
        mime_type="image/png",
        sha256="abc",
        phash="def",
        processing_time_ms=100,
        pipeline_version="1.0-mvp",
        image_properties={"width": 1, "height": 1, "color_mode": "RGB", "format": "PNG"},
        model_versions=[],
        deepfake_probability=0.2,
        synthetic_probability=0.3,
        face_count=0,
        per_face_scores=[],
        forensic_signals={},
        exif_summary={},
        provenance={"provenance_status": "absent", "notes": []},
        key_findings=["a", "b", "c"],
        weights={"model": 0.5, "forensic": 0.3, "metadata": 0.2},
        contributions={"model": 0.1, "forensic": 0.1, "metadata": 0.1, "provenance": 0.0},
        thresholds={},
        notes=[],
        limitations=[],
        trust_score=75.0,
    )
    for key in [
        "report_id",
        "created_at",
        "report_version",
        "pipeline_version",
        "image_properties",
        "summary",
        "model_results",
        "forensic_signals",
        "evidence",
        "artifacts",
        "recommended_actions",
        "signed_by",
    ]:
        assert key in report
