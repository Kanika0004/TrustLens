import numpy as np
from PIL import Image, ImageFilter


def resampling_score(image: Image.Image) -> dict:
    gray = image.convert("L")
    edges = gray.filter(ImageFilter.FIND_EDGES)
    data = np.array(edges, dtype=float)
    spectrum = np.abs(np.fft.fftshift(np.fft.fft2(data)))
    peak = float(np.max(spectrum))
    mean = float(np.mean(spectrum))
    ratio = peak / (mean + 1e-6)
    score = min(1.0, max(0.0, (ratio - 2.0) / 8.0))
    return {
        "signal_strength": score,
        "finding": "resampling periodicity check",
        "evidence": {"peak_mean_ratio": ratio},
    }
