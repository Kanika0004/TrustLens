from app.pipeline.scoring import compute_trust_score, verdict_from_score


def test_compute_trust_score_bounds():
    score, info = compute_trust_score(0.2, 0.3, 0.1)
    assert 0.0 <= score <= 100.0
    assert set(info["weights"].keys()) == {"model", "forensic", "metadata", "provenance"}


def test_verdict_thresholds():
    verdict, confidence = verdict_from_score(90.0)
    assert "Authentic" in verdict
    assert confidence in {"high", "medium", "low"}
