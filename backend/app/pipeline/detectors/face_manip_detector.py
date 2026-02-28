from dataclasses import dataclass
import numpy as np
from PIL import Image, ImageFilter


@dataclass
class FaceManipulationDetector:
    name: str = "heuristic-face-manipulation"
    version: str = "1.0-lite"

    def load_model(self) -> None:
        return None

    def predict(self, image: Image.Image) -> dict:
        return self.run(image)

    def run(self, image: Image.Image) -> dict:
        gray = image.convert("L")
        blurred = gray.filter(ImageFilter.GaussianBlur(radius=2))
        residual = np.array(gray, dtype=float) - np.array(blurred, dtype=float)
        variance = float(np.var(residual))
        sharpness = float(np.var(np.array(gray, dtype=float)))
        score = min(1.0, max(0.0, (0.4 + (sharpness / (variance + 1e-6)) * 0.03)))
        probability = 1.0 - score
        confidence = min(1.0, 0.5 + variance / (variance + 200.0))
        return {
            "probability": float(probability),
            "confidence": float(confidence),
            "features": {"variance": variance, "sharpness": sharpness},
        }
