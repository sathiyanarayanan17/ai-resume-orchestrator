"""Dashboard analytics endpoints."""
from fastapi import APIRouter
from app.database.connection import get_database

router = APIRouter()


@router.get("/stats")
async def get_dashboard_stats():
    db = get_database()
    total = await db.candidates.count_documents({})
    shortlisted = await db.candidates.count_documents({"status": "shortlisted"})
    rejected = await db.candidates.count_documents({"status": "rejected"})
    pending = await db.candidates.count_documents({"status": "pending_review"})
    processing = await db.candidates.count_documents({"status": "processing"})
    interviewed = await db.candidates.count_documents({"status": "interview_scheduled"})

    # Average AI score
    pipeline = [
        {"$match": {"analysis.score": {"$exists": True}}},
        {"$group": {"_id": None, "avg_score": {"$avg": "$analysis.score"}}}
    ]
    avg_result = await db.candidates.aggregate(pipeline).to_list(1)
    avg_score = avg_result[0]["avg_score"] if avg_result else 0

    return {
        "total_applications": total,
        "shortlisted": shortlisted,
        "rejected": rejected,
        "pending_review": pending,
        "processing": processing,
        "interview_scheduled": interviewed,
        "average_ai_score": round(avg_score, 1)
    }


@router.get("/pipeline")
async def get_pipeline_data():
    """Get candidates grouped by pipeline stage."""
    db = get_database()
    pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    result = await db.candidates.aggregate(pipeline).to_list(20)
    return [{"stage": r["_id"], "count": r["count"]} for r in result]


@router.get("/recent")
async def get_recent_activity(limit: int = 20):
    db = get_database()
    cursor = db.candidates.find(
        {}, {"profile.name": 1, "status": 1, "analysis.score": 1, "created_at": 1, "job_id": 1}
    ).sort("updated_at", -1).limit(limit)
    results = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        results.append(doc)
    return results
