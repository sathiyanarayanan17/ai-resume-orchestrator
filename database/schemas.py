"""MongoDB collection schemas and index initialization."""
from motor.motor_asyncio import AsyncIOMotorDatabase


async def init_collections(db: AsyncIOMotorDatabase):
    """Create collections with validation schemas and indexes."""

    # Candidates collection
    await db.command({
        "collMod": "candidates",
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["status", "created_at"],
                "properties": {
                    "job_id": {"bsonType": "string"},
                    "status": {
                        "enum": ["uploaded", "processing", "analyzed", "shortlisted",
                                 "rejected", "pending_review", "interview_scheduled", "hired"]
                    },
                    "profile": {
                        "bsonType": "object",
                        "properties": {
                            "name": {"bsonType": "string"},
                            "email": {"bsonType": "string"},
                            "phone": {"bsonType": "string"},
                            "skills": {"bsonType": "array"},
                            "education": {"bsonType": "array"},
                            "experience": {"bsonType": "array"},
                            "projects": {"bsonType": "array"},
                            "total_experience_years": {"bsonType": "double"}
                        }
                    },
                    "analysis": {
                        "bsonType": "object",
                        "properties": {
                            "score": {"bsonType": "double", "minimum": 0, "maximum": 100},
                            "confidence": {"bsonType": "double", "minimum": 0, "maximum": 1},
                            "strengths": {"bsonType": "array"},
                            "weaknesses": {"bsonType": "array"},
                            "recommendation": {"bsonType": "string"},
                            "summary": {"bsonType": "string"},
                            "job_match_score": {"bsonType": "double"},
                            "risk_flags": {"bsonType": "array"},
                            "keyword_matches": {"bsonType": "array"}
                        }
                    },
                    "resume_path": {"bsonType": "string"},
                    "workflow_id": {"bsonType": "string"},
                    "hr_decision": {"bsonType": "string"},
                    "hr_notes": {"bsonType": "string"},
                    "created_at": {"bsonType": "date"},
                    "updated_at": {"bsonType": "date"}
                }
            }
        },
        "validationLevel": "moderate"
    })

    # Indexes for candidates
    await db.candidates.create_index("status")
    await db.candidates.create_index("job_id")
    await db.candidates.create_index("created_at")
    await db.candidates.create_index("analysis.score")
    await db.candidates.create_index("profile.email", unique=True, sparse=True)

    # Jobs collection indexes
    await db.jobs.create_index("status")
    await db.jobs.create_index("created_at")

    # Workflows collection indexes
    await db.workflows.create_index("candidate_id", unique=True)
    await db.workflows.create_index("current_stage")
    await db.workflows.create_index("created_at")
