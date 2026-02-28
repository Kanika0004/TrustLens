def compute_trust_score(
    model_risk: float,
    forensic_risk: float,
    metadata_risk: float,
    provenance_score: float = 0.0,
) -> tuple[float, dict]:
    weights = {
        "model": 0.5,
        "forensic": 0.3,
        "metadata": 0.2,
        "provenance": 0.05,
    }
    combined_risk = (
        model_risk * weights["model"]
        + forensic_risk * weights["forensic"]
        + metadata_risk * weights["metadata"]
    )
    trust_boost = provenance_score * weights["provenance"]
    combined = max(0.0, min(1.0, combined_risk - trust_boost))
    trust_score = max(0.0, min(100.0, (1.0 - combined) * 100.0))
    contributions = {
        "model": model_risk * weights["model"],
        "forensic": forensic_risk * weights["forensic"],
        "metadata": metadata_risk * weights["metadata"],
        "provenance": -trust_boost,
    }
    return trust_score, {"weights": weights, "contributions": contributions}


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
