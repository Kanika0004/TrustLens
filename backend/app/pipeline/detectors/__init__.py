from .face_detector import FaceDetector
from .face_manip_detector import FaceManipulationDetector
from .synthetic_detector import SyntheticImageDetector


def get_detectors() -> dict:
    return {
        "face_detector": FaceDetector(),
        "face_manipulation": FaceManipulationDetector(),
        "synthetic_detector": SyntheticImageDetector(),
    }
