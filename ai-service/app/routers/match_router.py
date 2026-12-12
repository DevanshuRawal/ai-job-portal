from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.schemas.matching import (
    MatchRequest,
    MatchResponse,
    TalentSearchRequest,
    TalentSearchResult,
)
from app.services.vector_matcher import compute_hybrid_match, search_talent

router = APIRouter(prefix="/ai", tags=["Matching"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/match", response_model=MatchResponse)
def match_candidate_to_job(payload: MatchRequest):
    return compute_hybrid_match(payload)


@router.post("/talent-search", response_model=list[TalentSearchResult])
def semantic_talent_search(payload: TalentSearchRequest):
    return search_talent(payload)
