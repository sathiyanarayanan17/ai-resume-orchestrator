"""Job management endpoints."""
from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database.connection import get_database
from app.models.job import Job

router = APIRouter()


@router.post("/")
async def create_job(job: Job):
    db = get_database()
    result = await db.jobs.insert_one(job.model_dump())
    return {"id": str(result.inserted_id), "status": "created"}


@router.get("/")
async def list_jobs():
    db = get_database()
    cursor = db.jobs.find({"status": "active"}).sort("created_at", -1)
    jobs = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        jobs.append(doc)
    return jobs


@router.get("/{job_id}")
async def get_job(job_id: str):
    db = get_database()
    doc = await db.jobs.find_one({"_id": ObjectId(job_id)})
    if not doc:
        raise HTTPException(404, "Job not found")
    doc["id"] = str(doc.pop("_id"))
    return doc
