from app.schemas.matching import CandidateItem, MatchRequest, TalentSearchRequest
from app.services.vector_matcher import compute_hybrid_match, search_talent


def test_hybrid_match_scores_and_identifies_missing_skills():
    req = MatchRequest(
        candidate_skills=["Node.js", "TypeScript", "PostgreSQL"],
        candidate_text="Built REST APIs with Express and Prisma.",
        candidate_experience_years=2.5,
        job_title="Senior Backend Engineer",
        job_skills=["Node.js", "TypeScript", "PostgreSQL", "Docker"],
        job_description="Build Node.js APIs with Docker.",
        job_experience_min=2.0,
    )
    res = compute_hybrid_match(req)
    assert res.match_score >= 60
    assert "Docker" in res.missing_skills
    assert "Node.js" in res.matched_skills


def test_semantic_talent_search_ranks_best_candidate_first():
    req = TalentSearchRequest(
        query="Node React fintech engineer",
        candidates=[
            CandidateItem(user_id="1", full_name="Alice", skills=["Python", "Django"], headline="Backend Dev"),
            CandidateItem(user_id="2", full_name="Bob", skills=["Node.js", "React", "TypeScript"], headline="Fintech Engineer"),
        ],
    )
    results = search_talent(req)
    assert results[0].user_id == "2"
    assert results[0].relevance_score > results[1].relevance_score
