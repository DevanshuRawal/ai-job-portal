from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.resume_router import router as resume_router
from app.routers.match_router import router as match_router
from app.routers.copilot_router import router as copilot_router

app = FastAPI(title="AI Job Portal - AI Microservice", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-service"}


app.include_router(resume_router)
app.include_router(match_router)
app.include_router(copilot_router)
