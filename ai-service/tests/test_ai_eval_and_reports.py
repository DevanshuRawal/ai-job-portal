import time
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.services.chunker import chunk_text, fit_context_window
from app.services.evaluator import (
    evaluate_generation_hallucination,
    evaluate_retrieval_metrics,
    judge_tone_and_persona,
)

client = TestClient(app)
HEADERS = {"x-internal-key": settings.AI_INTERNAL_API_KEY}


# 1. Data Ingestion & Chunking + Context Window (Unit)
def test_chunking_splits_long_resume_with_overlap():
    long_text = " ".join([f"word{i}" for i in range(600)])
    chunks = chunk_text(long_text, chunk_size=200, overlap=40)
    assert len(chunks) >= 3
    assert chunks[0].split()[-40:] == chunks[1].split()[:40]


def test_context_window_truncates_safely_within_budget():
    huge_text = "Java Spring Boot " * 2000
    bounded = fit_context_window(huge_text, max_chars=1500)
    assert len(bounded) <= 1500


# 2. Retrieval Evaluation & Hybrid Search (AI & Accuracy Testing)
def test_retrieval_metrics_precision_recall_mrr():
    ranked_ids = ["job-2", "job-1", "job-4", "job-3"]
    relevant_ids = {"job-1", "job-2"}
    metrics = evaluate_retrieval_metrics(ranked_ids, relevant_ids, k=2)
    assert metrics["precision_at_k"] == 1.0
    assert metrics["recall_at_k"] == 1.0
    assert metrics["mrr"] == 1.0


# 3. Generation, Hallucination, Tone & Persona, LLM-as-a-Judge
def test_generation_hallucination_and_tone_judge():
    res = client.post(
        "/ai/generate-jd",
        headers=HEADERS,
        json={"title": "Backend Engineer", "company": "FinStack", "skills": ["Python", "FastAPI"]},
    )
    assert res.status_code == 200
    jd = res.json()["description"]

    hallucination = evaluate_generation_hallucination(jd, allowed_entities=["Backend Engineer", "FinStack", "Python", "FastAPI"])
    tone = judge_tone_and_persona(jd, expected_persona="professional_recruiter")
    assert hallucination["hallucination_risk"] == "LOW"
    assert tone["judge_score"] >= 8


# 4. Edge Cases, Noise, Boundary & Fallback Testing
def test_edge_cases_noise_unicode_and_short_input():
    noisy = "   <div>Python</div> 🚀🔥   FastAPI   PostgreSQL   !!!   " + ("x " * 20)
    res = client.post("/ai/ats-score", headers=HEADERS, json={"text": noisy})
    assert res.status_code == 200
    assert "Python" in res.json()["detected_skills"]

    too_short = client.post("/ai/ats-score", headers=HEADERS, json={"text": "hi"})
    assert too_short.status_code == 422


# 5. Performance & Latency Testing
def test_ai_matching_latency_under_budget():
    start = time.perf_counter()
    for _ in range(20):
        res = client.post(
            "/ai/match",
            headers=HEADERS,
            json={
                "candidate_skills": ["Python", "FastAPI", "Docker"],
                "candidate_text": "Backend engineer",
                "candidate_experience_years": 3,
                "job_title": "Python Engineer",
                "job_skills": ["Python", "FastAPI", "PostgreSQL"],
                "job_description": "Build APIs",
                "job_experience_min": 2,
            },
        )
        assert res.status_code == 200
    elapsed_ms = (time.perf_counter() - start) * 1000
    avg_ms = elapsed_ms / 20
    assert avg_ms < 100.0
