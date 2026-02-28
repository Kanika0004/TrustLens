import numpy as np
from PIL import Image


try:
    import cv2
except Exception:
    cv2 = None


def splicing_score(image: Image.Image) -> dict:
    if cv2 is None:
        return {
            "signal_strength": 0.0,
            "finding": "splicing check skipped",
            "evidence": {"reason": "opencv not available"},
        }
    data = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2GRAY)
    orb = cv2.ORB_create(500)
    keypoints, descriptors = orb.detectAndCompute(data, None)
    if descriptors is None or len(keypoints) < 10:
        return {
            "signal_strength": 0.0,
            "finding": "insufficient keypoints for splicing check",
            "evidence": {"keypoints": len(keypoints) if keypoints else 0},
        }
    matcher = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
    matches = matcher.match(descriptors, descriptors)
    image_matches = 0
    for match in matches:
        if match.queryIdx == match.trainIdx:
            continue
        pt1 = keypoints[match.queryIdx].pt
        pt2 = keypoints[match.trainIdx].pt
        if abs(pt1[0] - pt2[0]) > 20 or abs(pt1[1] - pt2[1]) > 20:
            image_matches += 1
    ratio = image_matches / max(1, len(matches))
    score = min(1.0, ratio * 2.0)
    return {
        "signal_strength": score,
        "finding": "copy-move/splicing hint check",
        "evidence": {"match_ratio": ratio, "matches": len(matches)},
    }
