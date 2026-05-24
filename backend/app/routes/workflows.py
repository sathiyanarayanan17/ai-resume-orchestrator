"""Workflow tracking endpoints."""
from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database.connection import get_database

router = APIRouter()


@router.get("/{candidate_id}")
async def get_workflow(candidate_id: str):
    db = get_database()
    doc = await db.workflows.find_one({"candidate_id": candidate_id})
    if not doc:
        raise HTTPException(404, "Workflow not found")
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.get("/")
async def list_workflows(stage: str = None, limit: int = 50):
    db = get_database()
    query = {"current_stage": stage} if stage else {}
    cursor = db.workflows.find(query).limit(limit).sort("created_at", -1)
    workflows = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        workflows.append(doc)
    return workflows
