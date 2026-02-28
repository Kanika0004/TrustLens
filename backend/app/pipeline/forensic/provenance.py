def detect_provenance(file_path: str, exif_summary: dict) -> dict:
    status = "absent"
    notes = []
    if any(exif_summary.values()):
        status = "present"
        notes.append("EXIF metadata present")
    with open(file_path, "rb") as file:
        data = file.read(1024 * 512)
    lower = data.lower()
    if b"c2pa" in lower or b"contentcredentials" in lower or b"content credentials" in lower:
        status = "present"
        notes.append("Possible C2PA/XMP markers detected")
    if status == "absent":
        notes.append("No provenance markers detected")
    return {"provenance_status": status, "notes": notes}
