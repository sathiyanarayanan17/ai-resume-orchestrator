"""Resume upload and PDF parsing endpoint."""
import os
import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from PyPDF2 import PdfReader
from io import BytesIO
from datetime import datetime
from app.database.connection import get_database
from app.models.candidate import Candidate, CandidateStatus

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(BytesIO(file_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...), job_id: str = Form("")):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are accepted")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(400, "File size exceeds 10MB limit")

    file_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.pdf")
    with open(file_path, "wb") as f:
        f.write(content)

    resume_text = extract_text_from_pdf(content)
    if not resume_text.strip():
        raise HTTPException(400, "Could not extract text from PDF")

    candidate = Candidate(
        job_id=job_id,
        resume_path=file_path,
        resume_text=resume_text,
        status=CandidateStatus.UPLOADED,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )

    db = get_database()
    result = await db.candidates.insert_one(candidate.model_dump())
    candidate_id = str(result.inserted_id)

    # Trigger workflow
    from app.services.workflow_engine import trigger_screening_workflow
    await trigger_screening_workflow(candidate_id, job_id)

    return {"candidate_id": candidate_id, "status": "uploaded", "message": "Resume uploaded and workflow initiated"}
