from app.services.llm_service import parse_resume_text, score_ats


def test_parse_resume_extracts_skills_and_embedding():
    text = (
        "Aarav Mehta | aarav@example.com | 3 years experience with Java, Spring Boot, "
        "PostgreSQL, Docker, and React. B.Tech in Computer Science. Reduced API latency by 40%."
    )
    parsed = parse_resume_text(text)
    assert "Java" in parsed.skills
    assert "Spring Boot" in parsed.skills
    assert parsed.experience_years == 3.0
    assert len(parsed.embedding) > 0


def test_ats_score_returns_valid_range():
    text = (
        "Experience: 2 years building Python, FastAPI, PostgreSQL, Docker, Git, and REST API "
        "services. Projects: Built an AI matcher improving screening by 35%. Contact: dev@example.com. "
        "Education: B.Tech CS."
    )
    ats = score_ats(text)
    assert 0 <= ats.ats_score <= 100
    assert "Python" in ats.detected_skills
