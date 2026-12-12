from pydantic import BaseModel, Field


class MatchRequest(BaseModel):
    candidate_skills: list[str] = Field(default_factory=list)
    candidate_text: str = ""
    candidate_experience_years: float = 0.0
    job_title: str = ""
    job_skills: list[str] = Field(default_factory=list)
    job_description: str = ""
    job_experience_min: float = 0.0


class MatchResponse(BaseModel):
    match_score: int = Field(..., ge=0, le=100)
    vector_similarity: float
    matched_skills: list[str]
    missing_skills: list[str]
    ai_summary: str


class CandidateItem(BaseModel):
    user_id: str
    full_name: str
    headline: str = ""
    skills: list[str] = Field(default_factory=list)
    experience_years: float = 0.0
    resume_text: str = ""


class TalentSearchRequest(BaseModel):
    query: str = Field(..., min_length=2)
    candidates: list[CandidateItem] = Field(default_factory=list)


class TalentSearchResult(BaseModel):
    user_id: str
    full_name: str
    headline: str
    relevance_score: int
    matched_terms: list[str]
    skills: list[str]
    experience_years: float
