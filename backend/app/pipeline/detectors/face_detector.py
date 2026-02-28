from dataclasses import dataclass
from typing import List, Tuple
import numpy as np
from PIL import Image


try:
    import cv2
except Exception:
    cv2 = None


@dataclass
class FaceDetector:
    name: str = "opencv-haar-face-detector"
    version: str = "4.x"

    def load_model(self) -> None:
        return None

    def predict(self, image: Image.Image) -> dict:
        return self.run(image)

    def run(self, image: Image.Image) -> dict:
        if cv2 is None:
            return {"faces": [], "error": "opencv not available"}
        gray = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2GRAY)
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        detector = cv2.CascadeClassifier(cascade_path)
        faces = detector.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
        boxes: List[Tuple[int, int, int, int]] = []
        for (x, y, w, h) in faces:
            boxes.append((int(x), int(y), int(w), int(h)))
        return {"faces": boxes}
