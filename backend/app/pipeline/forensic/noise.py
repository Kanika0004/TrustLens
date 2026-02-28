import numpy as np
from PIL import Image, ImageFilter


def noise_consistency(image: Image.Image, grid: int = 8) -> dict:
    gray = image.convert("L")
    blurred = gray.filter(ImageFilter.GaussianBlur(radius=1.2))
    residual = np.array(gray, dtype=float) - np.array(blurred, dtype=float)
    h, w = residual.shape
    block_h = max(1, h // grid)
    block_w = max(1, w // grid)
    variances = []
    for y in range(0, h, block_h):
        for x in range(0, w, block_w):
            block = residual[y : y + block_h, x : x + block_w]
            variances.append(float(np.var(block)))
    mean_var = float(np.mean(variances)) if variances else 0.0
    std_var = float(np.std(variances)) if variances else 0.0
    inconsistency = min(1.0, std_var / (mean_var + 1e-6))
    return {
        "signal_strength": inconsistency,
        "finding": "noise residual consistency check",
        "evidence": {"mean_variance": mean_var, "std_variance": std_var},
    }
