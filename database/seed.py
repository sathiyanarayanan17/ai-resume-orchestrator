"""Seed database with sample job postings for demo."""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

SAMPLE_JOBS = [
    {
        "title": "Senior Full Stack Developer",
        "department": "Engineering",
        "location": "Remote",
        "requirements": {
            "required_skills": ["Python", "React", "Node.js", "PostgreSQL", "REST APIs"],
            "preferred_skills": ["TypeScript", "Docker", "AWS", "GraphQL"],
            "min_experience_years": 4,
            "education_level": "Bachelor's in CS or equivalent",
            "description": "Build and maintain scalable web applications"
        },
        "status": "active",
        "created_at": datetime.utcnow()
    },
    {
        "title": "Machine Learning Engineer",
        "department": "AI/ML",
        "location": "Hybrid - Bangalore",
        "requirements": {
            "required_skills": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "SQL"],
            "preferred_skills": ["MLOps", "Kubernetes", "Spark", "NLP"],
            "min_experience_years": 3,
            "education_level": "Master's in CS/ML/Statistics",
            "description": "Design and deploy ML models for production systems"
        },
        "status": "active",
        "created_at": datetime.utcnow()
    },
    {
        "title": "DevOps Engineer",
        "department": "Infrastructure",
        "location": "Remote",
        "requirements": {
            "required_skills": ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD"],
            "preferred_skills": ["Python", "Go", "Ansible", "Monitoring"],
            "min_experience_years": 3,
            "education_level": "Bachelor's in CS or equivalent",
            "description": "Manage cloud infrastructure and deployment pipelines"
        },
        "status": "active",
        "created_at": datetime.utcnow()
    }
]


async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["resume_orchestrator"]
    existing = await db.jobs.count_documents({})
    if existing == 0:
        await db.jobs.insert_many(SAMPLE_JOBS)
        print(f"Seeded {len(SAMPLE_JOBS)} sample jobs")
    else:
        print(f"Database already has {existing} jobs, skipping seed")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
