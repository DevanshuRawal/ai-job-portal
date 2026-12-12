from app.schemas.matching import (
    MatchRequest,
    MatchResponse,
    TalentSearchRequest,
    TalentSearchResult,
)
from app.services.embedding_service import cosine_similarity, generate_embedding


def compute_hybrid_match(req: MatchRequest) -> MatchResponse:
    """Combines vector cosine similarity + deterministic skill overlap + experience check."""
    cand_skills_norm = {s.strip().lower(): s.strip() for s in req.candidate_skills if s.strip()}
    cand_text_lower = (req.candidate_text or "").lower()

    req_skills = [s.strip() for s in req.job_skills if s.strip()]
    matched: list[str] = []
    missing: list[str] = []

    for skill in req_skills:
        low = skill.lower()
        if low in cand_skills_norm or low in cand_text_lower:
            matched.append(skill)
        else:
            missing.append(skill)

    skill_ratio = (len(matched) / len(req_skills)) if req_skills else 0.7

    cand_vec = generate_embedding(f"{' '.join(req.candidate_skills)} {req.candidate_text}")
    job_vec = generate_embedding(f"{req.job_title} {' '.join(req.job_skills)} {req.job_description}")
    vec_sim = cosine_similarity(cand_vec, job_vec)

    exp_bonus = 1.0 if req.candidate_experience_years >= req.job_experience_min else (
        max(0.4, req.candidate_experience_years / req.job_experience_min) if req.job_experience_min > 0 else 1.0
    )

    if not req.candidate_skills and not req.candidate_text.strip():
        score = 0
        summary = "Upload your resume or add skills in Profile to unlock AI match scoring."
    else:
        combined = (0.60 * skill_ratio) + (0.25 * vec_sim) + (0.15 * exp_bonus)
        score = max(0, min(100, round(combined * 100)))
        if not missing:
            summary = f"Strong match ({score}%): all {len(matched)} required skills covered."
        else:
            summary = f"{score}% match ({len(matched)}/{len(req_skills)} skills). Missing: {', '.join(missing[:4])}."

    return MatchResponse(
        match_score=score,
        vector_similarity=round(vec_sim, 3),
        matched_skills=matched,
        missing_skills=missing,
        ai_summary=summary,
    )


def search_talent(req: TalentSearchRequest) -> list[TalentSearchResult]:
    query_vec = generate_embedding(req.query)
    query_terms = [t.strip().lower() for t in req.query.split() if len(t.strip()) > 1]

    results: list[TalentSearchResult] = []
    for c in req.candidates:
        cand_blob = f"{c.headline} {' '.join(c.skills)} {c.resume_text}".lower()
        matched_terms = [t for t in query_terms if t in cand_blob]
        term_ratio = (len(matched_terms) / len(query_terms)) if query_terms else 0.0
        vec_sim = cosine_similarity(query_vec, generate_embedding(cand_blob))
        relevance = round(((0.65 * term_ratio) + (0.35 * vec_sim)) * 100)

        results.append(
            TalentSearchResult(
                user_id=c.user_id,
                full_name=c.full_name,
                headline=c.headline,
                relevance_score=relevance,
                matched_terms=matched_terms,
                skills=c.skills,
                experience_years=c.experience_years,
            )
        )

    results.sort(key=lambda r: r.relevance_score, reverse=True)
    return results
