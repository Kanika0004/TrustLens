import numpy as np
from PIL import Image


def sharpness_variance_score(image: Image.Image, grid: int = 6) -> dict:
    gray = np.array(image.convert("L"), dtype=float)
    h, w = gray.shape
    block_h = max(1, h // grid)
    block_w = max(1, w // grid)
    variances = []
    for y in range(0, h, block_h):
        for x in range(0, w, block_w):
            block = gray[y : y + block_h, x : x + block_w]
            lap = np.gradient(block)[0]
            variances.append(float(np.var(lap)))
    mean_var = float(np.mean(variances)) if variances else 0.0
    std_var = float(np.std(variances)) if variances else 0.0
    inconsistency = min(1.0, std_var / (mean_var + 1e-6))
    return {
        "signal_strength": inconsistency,
        "finding": "local sharpness variance check",
        "evidence": {"mean_variance": mean_var, "std_variance": std_var},
    }
