from PIL import ExifTags, Image


def extract_exif(image: Image.Image) -> tuple[dict, list[str], float, float]:
    exif_summary = {
        "camera_make": None,
        "camera_model": None,
        "software": None,
        "date_time": None,
        "gps_present": False,
    }
    anomalies: list[str] = []
    completeness_count = 0
    raw_exif = image.getexif()
    if raw_exif:
        for tag_id, value in raw_exif.items():
            tag = ExifTags.TAGS.get(tag_id, tag_id)
            if tag == "Make":
                exif_summary["camera_make"] = str(value)
                completeness_count += 1
            elif tag == "Model":
                exif_summary["camera_model"] = str(value)
                completeness_count += 1
            elif tag == "Software":
                exif_summary["software"] = str(value)
            elif tag == "DateTime":
                exif_summary["date_time"] = str(value)
                completeness_count += 1
            elif tag == "GPSInfo":
                exif_summary["gps_present"] = True
    if not exif_summary["camera_make"] or not exif_summary["camera_model"]:
        anomalies.append("missing camera make/model")
    if exif_summary["software"]:
        anomalies.append("software tag indicates editing")
    if not exif_summary["date_time"]:
        anomalies.append("missing capture timestamp")
    completeness_score = min(1.0, completeness_count / 3.0)
    anomaly_score = min(1.0, len(anomalies) / 3.0)
    if exif_summary["software"]:
        anomaly_score = min(1.0, anomaly_score + 0.2)
    return exif_summary, anomalies, anomaly_score, completeness_score
