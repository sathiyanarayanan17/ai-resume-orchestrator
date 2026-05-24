"""Candidate data models."""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class CandidateStatus(str, Enum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    ANALYZED = "analyzed"
    SHORTLISTED = "shortlisted"
    REJECTED = "rejected"
    PENDING_REVIEW = "pending_review"
    INTERVIEW_SCHEDULED = "interview_scheduled"
    HIRED = "hired"


class AIAnalysis(BaseModel):
    score: float = Field(ge=0, le=100)
    confidence: float = Field(ge=0, le=1)
    strengths: list[str] = []
    weaknesses: list[str] = []
    recommendation: str = ""
    summary: str = ""
    job_match_score: float = 0
    risk_flags: list[str] = []
    keyword_matches: list[str] = []


class CandidateProfile(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    skills: list[str] = []
    education: list[dict] = []
    experience: list[dict] = []
    projects: list[dict] = []
    total_experience_years: float = 0


class Candidate(BaseModel):
    job_id: str = ""
    profile: CandidateProfile = CandidateProfile()
    analysis: Optional[AIAnalysis] = None
    status: CandidateStatus = CandidateStatus.UPLOADED
    resume_path: str = ""
    resume_text: str = ""
    workflow_id: Optional[str] = None
    hr_notes: str = ""
    hr_decision: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class CandidateResponse(Candidate):
    id: str = ""
