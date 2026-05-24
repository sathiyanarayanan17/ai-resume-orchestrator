"""Email notification service."""
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from bson import ObjectId
from app.config import get_settings
from app.database.connection import get_database

TEMPLATES = {
    "shortlisted": {
        "subject": "Congratulations! You've been shortlisted",
        "body": """Dear {name},

We are pleased to inform you that your application has been shortlisted for the next stage of our hiring process.

Our team was impressed with your qualifications and experience. We will be in touch shortly with details about the next steps.

Best regards,
HR Team"""
    },
    "rejected": {
        "subject": "Application Update",
        "body": """Dear {name},

Thank you for your interest in our organization and for taking the time to apply.

After careful consideration, we have decided to move forward with other candidates whose qualifications more closely match our current requirements.

We encourage you to apply for future openings that match your profile.

Best regards,
HR Team"""
    },
    "interview_scheduled": {
        "subject": "Interview Scheduled",
        "body": """Dear {name},

We are excited to invite you for an interview. Please check your calendar for the scheduled time.

Please confirm your availability by replying to this email.

Best regards,
HR Team"""
    }
}


async def send_status_email(candidate_id: str, status: str):
    """Send email notification based on candidate status."""
    settings = get_settings()
    if not settings.smtp_user:
        return  # Skip if email not configured

    db = get_database()
    candidate = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not candidate:
        return

    email = candidate.get("profile", {}).get("email", "")
    name = candidate.get("profile", {}).get("name", "Candidate")
    if not email:
        return

    template_key = status if status in TEMPLATES else None
    if status == "shortlisted":
        template_key = "shortlisted"
    elif status == "rejected":
        template_key = "rejected"
    else:
        return

    template = TEMPLATES[template_key]
    msg = MIMEMultipart()
    msg["From"] = settings.from_email
    msg["To"] = email
    msg["Subject"] = template["subject"]
    msg.attach(MIMEText(template["body"].format(name=name), "plain"))

    try:
        await aiosmtplib.send(
            msg,
            hostname=settings.smtp_host,
            port=settings.smtp_port,
            username=settings.smtp_user,
            password=settings.smtp_password,
            use_tls=True
        )
    except Exception:
        pass  # Log but don't fail
