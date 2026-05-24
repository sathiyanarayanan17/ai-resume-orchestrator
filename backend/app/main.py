"""AI Resume Screening & Hiring Workflow Orchestrator - Main Application"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import candidates, workflows, jobs, dashboard, uploads
from app.database.connection import connect_db, close_db

app = FastAPI(
    title="AI Resume Screening & Hiring Workflow Orchestrator",
    description="Enterprise-grade agentic workflow for automated hiring pipeline",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_event_handler("startup", connect_db)
app.add_event_handler("shutdown", close_db)

app.include_router(uploads.router, prefix="/api/uploads", tags=["Uploads"])
app.include_router(candidates.router, prefix="/api/candidates", tags=["Candidates"])
app.include_router(workflows.router, prefix="/api/workflows", tags=["Workflows"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "AI Resume Orchestrator"}
