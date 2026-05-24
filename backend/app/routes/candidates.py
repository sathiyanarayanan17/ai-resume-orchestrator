"""Candidate management endpoints."""
from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId
from datetime import datetime
from app.database.connection import get_database
from app.models.candidate import CandidateStatus

router = APIRouter()


@router.get("/")
async def list_candidates(
    status: str = Query(None),
    job_id: str = Query(None),
    min_score: float = Query(None),
    skip: int = 0,
    limit: int = 50
):
    db = get_database()
    query = {}
    if status:
        query["status"] = status
    if job_id:
        query["job_id"] = job_id
    if min_score is not None:
        query["analysis.score"] = {"$gte": min_score}

    cursor = db.candidates.find(query).skip(skip).limit(limit).sort("created_at", -1)
    candidates = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        candidates.append(doc)
    return candidates


@router.get("/{candidate_id}")
async def get_candidate(candidate_id: str):
    db = get_database()
    doc = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not doc:
        raise HTTPException(404, "Candidate not found")
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.patch("/{candidate_id}/decision")
async def hr_decision(candidate_id: str, decision: str, notes: str = ""):
    """HR approves, rejects, or escalates a candidate."""
    if decision not in ["approve", "reject", "escalate"]:
        raise HTTPException(400, "Decision must be approve, reject, or escalate")

    db = get_database()
    status_map = {
        "approve": CandidateStatus.SHORTLISTED,
        "reject": CandidateStatus.REJECTED,
        "escalate": CandidateStatus.PENDING_REVIEW
    }

    result = await db.candidates.update_one(
        {"_id": ObjectId(candidate_id)},
        {"$set": {
            "status": status_map[decision],
            "hr_decision": decision,
            "hr_notes": notes,
            "updated_at": datetime.utcnow()
        }}
    )
    if result.modified_count == 0:
        raise HTTPException(404, "Candidate not found")

    # Trigger post-decision workflow
    from app.services.workflow_engine import handle_hr_decision
    await handle_hr_decision(candidate_id, decision)

    return {"status": "updated", "decision": decision}
