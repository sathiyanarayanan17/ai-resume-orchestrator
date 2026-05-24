"""AI Resume Analysis Agent using Gemini API."""
import json
import google.generativeai as genai
from app.config import get_settings
from app.models.candidate import AIAnalysis, CandidateProfile

EXTRACTION_PROMPT = """Analyze this resume and extract structured information.
Return ONLY valid JSON with this exact structure:
{
  "name": "candidate full name",
  "email": "email address",
  "phone": "phone number",
  "skills": ["skill1", "skill2"],
  "education": [{"degree": "", "institution": "", "year": ""}],
  "experience": [{"title": "", "company": "", "duration": "", "description": ""}],
  "projects": [{"name": "", "description": "", "technologies": []}],
  "total_experience_years": 0
}

Resume text:
{resume_text}
"""

EVALUATION_PROMPT = """You are an expert HR AI evaluator. Analyze this candidate against the job requirements.

Candidate Profile:
{profile}

Job Requirements:
- Required Skills: {required_skills}
- Preferred Skills: {preferred_skills}
- Minimum Experience: {min_experience} years
- Education Level: {education_level}
- Job Description: {job_description}

Return ONLY valid JSON:
{{
  "score": <0-100 numeric score>,
  "confidence": <0.0-1.0 confidence in your assessment>,
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "recommendation": "shortlist|reject|review",
  "summary": "2-3 sentence summary",
  "job_match_score": <0-100>,
  "risk_flags": ["any concerns"],
  "keyword_matches": ["matched keywords from job requirements"]
}}

Be objective. Score based on actual skill match, experience relevance, and education fit.
"""


class ResumeAnalysisAgent:
    def __init__(self):
        settings = get_settings()
        genai.configure(api_key=settings.gemini_api_key)
        self.model = genai.GenerativeModel("gemini-1.5-flash")

    async def extract_profile(self, resume_text: str) -> CandidateProfile:
        prompt = EXTRACTION_PROMPT.format(resume_text=resume_text[:8000])
        response = self.model.generate_content(prompt)
        text = response.text.strip()
        # Clean markdown code fences if present
        if text.startswith("```"):
            text = text.split("\n", 1)[1].rsplit("```", 1)[0]
        data = json.loads(text)
        return CandidateProfile(**data)

    async def evaluate_candidate(self, profile: CandidateProfile, job_requirements: dict) -> AIAnalysis:
        prompt = EVALUATION_PROMPT.format(
            profile=json.dumps(profile.model_dump(), indent=2),
            required_skills=", ".join(job_requirements.get("required_skills", [])),
            preferred_skills=", ".join(job_requirements.get("preferred_skills", [])),
            min_experience=job_requirements.get("min_experience_years", 0),
            education_level=job_requirements.get("education_level", "Any"),
            job_description=job_requirements.get("description", "General position")
        )
        response = self.model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("\n", 1)[1].rsplit("```", 1)[0]
        data = json.loads(text)
        return AIAnalysis(**data)


resume_agent = ResumeAnalysisAgent()
