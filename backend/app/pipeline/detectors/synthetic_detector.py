from dataclasses import dataclass
import numpy as np
from PIL import Image, ImageFilter


@dataclass
class SyntheticImageDetector:
    name: str = "heuristic-synthetic-detector"
    version: str = "1.0-lite"

    def load_model(self) -> None:
        return None

    def predict(self, image: Image.Image) -> dict:
        return self.run(image)

    def run(self, image: Image.Image) -> dict:
        gray = image.convert("L")
        edges = gray.filter(ImageFilter.FIND_EDGES)
        edge_mean = float(np.mean(np.array(edges)))
        edge_std = float(np.std(np.array(edges)))
        entropy = float(np.mean(np.histogram(np.array(gray), bins=256, density=True)[0] + 1e-12))
        smoothness = min(1.0, max(0.0, 1.0 - (edge_std / (edge_mean + 1e-6))))
        probability = min(1.0, max(0.0, 0.25 + smoothness * 0.6 + (1.0 - entropy) * 0.15))
        confidence = min(1.0, 0.45 + edge_std / (edge_std + 80.0))
        return {
            "probability": float(probability),
            "confidence": float(confidence),
            "features": {"edge_mean": edge_mean, "edge_std": edge_std, "entropy": entropy},
        }
