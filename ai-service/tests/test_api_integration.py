from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)
HEADERS = {"x-internal-key": settings.AI_INTERNAL_API_KEY}


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_rejects_missing_internal_api_key():
    res = client.post("/ai/parse-resume", json={"text": "Java Spring Boot Docker PostgreSQL 2 years experience"})
    assert res.status_code == 401


def test_full_ai_endpoints_integration():
    ats_res = client.post(
        "/ai/ats-score",
        headers=HEADERS,
        json={"text": "Aarav | aarav@example.com | 2 years Python FastAPI PostgreSQL Docker Git REST API. Reduced latency by 30%. Experience Education Projects."},
    )
    assert ats_res.status_code == 200
    assert 0 <= ats_res.json()["ats_score"] <= 100

    match_res = client.post(
        "/ai/match",
        headers=HEADERS,
        json={
            "candidate_skills": ["Python", "FastAPI"],
            "candidate_text": "Built REST APIs",
            "candidate_experience_years": 2,
            "job_title": "Python Engineer",
            "job_skills": ["Python", "FastAPI", "Docker"],
            "job_description": "FastAPI backend",
            "job_experience_min": 1,
        },
    )
    assert match_res.status_code == 200
    assert "Docker" in match_res.json()["missing_skills"]

    jd_res = client.post(
        "/ai/generate-jd",
        headers=HEADERS,
        json={"title": "Backend Engineer", "company": "FinStack", "skills": ["Node.js", "PostgreSQL"]},
    )
    assert jd_res.status_code == 200
    assert "Backend Engineer" in jd_res.json()["description"]
