from pathlib import Path
from PIL import Image
from app.core.storage import detect_magic_bytes


def test_detect_magic_bytes_png(tmp_path: Path):
    path = tmp_path / "sample.png"
    Image.new("RGB", (4, 4), color="blue").save(path, format="PNG")
    assert detect_magic_bytes(str(path)) == "PNG"
