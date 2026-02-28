from PIL import ExifTags, Image


def extract_exif(image: Image.Image) -> tuple[dict, list[str], float]:
    exif_summary = {
        "camera_make": None,
        "camera_model": None,
        "software": None,
        "date_time": None,
        "gps_present": False,
    }
    anomalies: list[str] = []
    raw_exif = image.getexif()
    if raw_exif:
        for tag_id, value in raw_exif.items():
            tag = ExifTags.TAGS.get(tag_id, tag_id)
            if tag == "Make":
                exif_summary["camera_make"] = str(value)
            elif tag == "Model":
                exif_summary["camera_model"] = str(value)
            elif tag == "Software":
                exif_summary["software"] = str(value)
            elif tag == "DateTime":
                exif_summary["date_time"] = str(value)
            elif tag == "GPSInfo":
                exif_summary["gps_present"] = True
    if not exif_summary["camera_make"] or not exif_summary["camera_model"]:
        anomalies.append("missing camera make/model")
    if exif_summary["software"]:
        anomalies.append("software tag indicates editing")
    if not exif_summary["date_time"]:
        anomalies.append("missing capture timestamp")
    anomaly_score = min(1.0, len(anomalies) / 3.0)
    return exif_summary, anomalies, anomaly_score
