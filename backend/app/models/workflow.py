"""Workflow tracking models."""
from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum


class WorkflowStage(str, Enum):
    INITIATED = "initiated"
    RESUME_UPLOADED = "resume_uploaded"
    AI_PROCESSING = "ai_processing"
    AI_COMPLETE = "ai_complete"
    ROUTING_DECISION = "routing_decision"
    HR_REVIEW = "hr_review"
    APPROVED = "approved"
    REJECTED = "rejected"
    EMAIL_SENT = "email_sent"
    INTERVIEW_SCHEDULED = "interview_scheduled"
    COMPLETED = "completed"
    ESCALATED = "escalated"
    ERROR = "error"


class WorkflowEvent(BaseModel):
    stage: WorkflowStage
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    details: str = ""
    actor: str = "system"


class Workflow(BaseModel):
    candidate_id: str
    job_id: str
    current_stage: WorkflowStage = WorkflowStage.INITIATED
    events: list[WorkflowEvent] = []
    uipath_job_id: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: datetime | None = None
