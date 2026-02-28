import numpy as np
from PIL import Image


def compression_artifact_score(image: Image.Image, block_size: int = 8) -> dict:
    gray = np.array(image.convert("L"), dtype=float)
    h, w = gray.shape
    vertical_edges = np.abs(gray[:, block_size::block_size] - gray[:, block_size - 1 :: block_size])
    horizontal_edges = np.abs(gray[block_size::block_size, :] - gray[block_size - 1 :: block_size, :])
    boundary_mean = float(np.mean(np.concatenate([vertical_edges.flatten(), horizontal_edges.flatten()])))
    interior = gray[:, 1:] - gray[:, :-1]
    interior_mean = float(np.mean(np.abs(interior)))
    ratio = boundary_mean / (interior_mean + 1e-6)
    score = min(1.0, max(0.0, (ratio - 1.0) / 3.0))
    return {
        "signal_strength": score,
        "finding": "jpeg block artifact consistency check",
        "evidence": {"boundary_mean": boundary_mean, "interior_mean": interior_mean, "ratio": ratio},
    }
