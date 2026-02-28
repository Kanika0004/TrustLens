import io
import numpy as np
from PIL import Image


def compute_ela(image: Image.Image, quality: int = 90) -> dict:
    rgb = image.convert("RGB")
    buffer = io.BytesIO()
    rgb.save(buffer, format="JPEG", quality=quality)
    buffer.seek(0)
    recompressed = Image.open(buffer)
    diff = np.abs(np.array(rgb, dtype=float) - np.array(recompressed, dtype=float))
    mean_val = float(np.mean(diff))
    var_val = float(np.var(diff))
    max_val = float(np.max(diff))
    signal_strength = min(1.0, mean_val / 20.0)
    return {
        "signal_strength": signal_strength,
        "finding": "compression artifacts analyzed",
        "evidence": {
            "quality": quality,
            "mean": mean_val,
            "variance": var_val,
            "max": max_val,
        },
    }
