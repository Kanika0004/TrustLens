from PIL import Image
from app.pipeline.forensic.exif import extract_exif


def test_extract_exif_missing_metadata():
    image = Image.new("RGB", (10, 10), color="red")
    exif_summary, anomalies, anomaly_score, completeness_score = extract_exif(image)
    assert exif_summary["camera_make"] is None
    assert "missing camera make/model" in anomalies
    assert anomaly_score >= 0.3
    assert completeness_score <= 0.1
