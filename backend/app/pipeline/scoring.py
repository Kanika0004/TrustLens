def compute_trust_score(
    model_risk: float,
    forensic_risk: float,
    metadata_risk: float,
) -> tuple[float, dict]:
    weights = {
        "model": 0.5,
        "forensic": 0.3,
        "metadata": 0.2,
    }
    combined = (
        model_risk * weights["model"]
        + forensic_risk * weights["forensic"]
        + metadata_risk * weights["metadata"]
    )
    trust_score = max(0.0, min(100.0, (1.0 - combined) * 100.0))
    return trust_score, {"weights": weights}


def verdict_from_score(score: float) -> tuple[str, str]:
    if score >= 85:
        return "Verified Authentic (High Confidence)", "high"
    if score >= 70:
        return "Likely Authentic (Moderate Confidence)", "medium"
    if score >= 50:
        return "Suspicious (Needs Review)", "medium"
    if score >= 30:
        return "Likely Manipulated / Synthetic", "low"
    return "Manipulated / Synthetic (High Confidence)", "high"
