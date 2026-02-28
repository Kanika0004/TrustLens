import hashlib
import time
from pathlib import Path
from typing import Tuple
from fastapi import UploadFile
from PIL import Image
from PIL import ImageOps
import imagehash
from .config import get_settings


def ensure_upload_dir() -> Path:
    settings = get_settings()
    path = Path(settings.upload_dir)
    path.mkdir(parents=True, exist_ok=True)
    return path


def save_upload(file: UploadFile, job_id: str) -> Tuple[str, int, str, str]:
    settings = get_settings()
    upload_dir = ensure_upload_dir()
    file_ext = Path(file.filename or "").suffix or ".bin"
    file_path = upload_dir / f"{job_id}{file_ext}"
    sha256 = hashlib.sha256()
    size = 0
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    with file_path.open("wb") as buffer:
        while True:
            chunk = file.file.read(1024 * 1024)
            if not chunk:
                break
            size += len(chunk)
            if size > max_bytes:
                file_path.unlink(missing_ok=True)
                raise ValueError("File too large")
            sha256.update(chunk)
            buffer.write(chunk)
    return str(file_path), size, sha256.hexdigest(), file.content_type or "application/octet-stream"


def compute_phash(image_path: str) -> str:
    image = Image.open(image_path)
    return str(imagehash.phash(image))


def detect_magic_bytes(image_path: str) -> str:
    with open(image_path, "rb") as file:
        header = file.read(16)
    if header.startswith(b"\xFF\xD8\xFF"):
        return "JPEG"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if header.startswith(b"RIFF") and b"WEBP" in header[8:16]:
        return "WEBP"
    if header.startswith(b"II*\x00") or header.startswith(b"MM\x00*"):
        return "TIFF"
    raise ValueError("Unrecognized image format")


def validate_image_format(image_path: str) -> str:
    detected = detect_magic_bytes(image_path)
    image = Image.open(image_path)
    image.verify()
    image = Image.open(image_path)
    if not image.format:
        raise ValueError("Unrecognized image format")
    return detected


def get_image_properties(image_path: str) -> dict:
    image = Image.open(image_path)
    image = ImageOps.exif_transpose(image)
    return {
        "width": image.width,
        "height": image.height,
        "color_mode": image.mode,
        "format": image.format,
    }


def cleanup_expired_uploads() -> int:
    settings = get_settings()
    upload_dir = ensure_upload_dir()
    now = time.time()
    ttl_seconds = settings.file_ttl_hours * 3600
    removed = 0
    for file in upload_dir.iterdir():
        if not file.is_file():
            continue
        age = now - file.stat().st_mtime
        if age >= ttl_seconds:
            file.unlink(missing_ok=True)
            removed += 1
    return removed
