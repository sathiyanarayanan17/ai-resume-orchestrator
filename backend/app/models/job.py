"""Job posting data models."""
from pydantic import BaseModel, Field
from datetime import datetime


class JobRequirements(BaseModel):
    required_skills: list[str] = []
    preferred_skills: list[str] = []
    min_experience_years: float = 0
    education_level: str = ""
    description: str = ""


class Job(BaseModel):
    title: str
    department: str = ""
    location: str = ""
    requirements: JobRequirements = JobRequirements()
    status: str = "active"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class JobResponse(Job):
    id: str = ""
    total_applications: int = 0
