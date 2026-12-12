from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.core.security import verify_internal_api_key
from app.schemas.resume import AtsScoreResponse, ParsedResumeResponse, ResumeTextRequest
from app.services.llm_service import parse_resume_text, score_ats
from app.services.text_extractor import extract_text_from_pdf_bytes

router = APIRouter(prefix="/ai", tags=["Resume"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/parse-resume", response_model=ParsedResumeResponse)
def parse_resume(payload: ResumeTextRequest):
    return parse_resume_text(payload.text)


@router.post("/parse-resume-pdf", response_model=ParsedResumeResponse)
async def parse_resume_pdf(file: UploadFile = File(...)):
    try:
        data = await file.read()
        text = extract_text_from_pdf_bytes(data)
        return parse_resume_text(text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/ats-score", response_model=AtsScoreResponse)
def ats_score(payload: ResumeTextRequest):
    return score_ats(payload.text)
