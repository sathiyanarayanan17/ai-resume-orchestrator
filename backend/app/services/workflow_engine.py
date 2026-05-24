"""Workflow orchestration engine - coordinates AI analysis, routing, and UiPath triggers."""
from datetime import datetime
from bson import ObjectId
from app.database.connection import get_database
from app.models.workflow import Workflow, WorkflowEvent, WorkflowStage
from app.models.candidate import CandidateStatus
from app.config import get_settings


async def trigger_screening_workflow(candidate_id: str, job_id: str):
    """Main workflow: upload → AI analysis → routing → approval/automation."""
    db = get_database()
    settings = get_settings()

    # Create workflow record
    workflow = Workflow(
        candidate_id=candidate_id,
        job_id=job_id,
        current_stage=WorkflowStage.RESUME_UPLOADED,
        events=[WorkflowEvent(stage=WorkflowStage.RESUME_UPLOADED, details="Resume uploaded")]
    )
    wf_result = await db.workflows.insert_one(workflow.model_dump())
    workflow_id = str(wf_result.inserted_id)

    # Update candidate with workflow reference
    await db.candidates.update_one(
        {"_id": ObjectId(candidate_id)},
        {"$set": {"workflow_id": workflow_id, "status": CandidateStatus.PROCESSING}}
    )

    # Stage: AI Processing
    await update_workflow_stage(workflow_id, WorkflowStage.AI_PROCESSING, "AI analysis started")

    try:
        from app.services.ai_agent import resume_agent

        # Get candidate resume text
        candidate = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
        resume_text = candidate["resume_text"]

        # Extract profile
        profile = await resume_agent.extract_profile(resume_text)

        # Get job requirements
        job_requirements = {}
        if job_id:
            job = await db.jobs.find_one({"_id": ObjectId(job_id)})
            if job:
                job_requirements = job.get("requirements", {})

        # Evaluate candidate
        analysis = await resume_agent.evaluate_candidate(profile, job_requirements)

        # Save results
        await db.candidates.update_one(
            {"_id": ObjectId(candidate_id)},
            {"$set": {
                "profile": profile.model_dump(),
                "analysis": analysis.model_dump(),
                "status": CandidateStatus.ANALYZED,
                "updated_at": datetime.utcnow()
            }}
        )

        await update_workflow_stage(workflow_id, WorkflowStage.AI_COMPLETE, f"Score: {analysis.score}")

        # Routing decision based on confidence and score
        await route_candidate(candidate_id, workflow_id, analysis.score, analysis.confidence, settings)

    except Exception as e:
        await update_workflow_stage(workflow_id, WorkflowStage.ERROR, str(e))
        await db.candidates.update_one(
            {"_id": ObjectId(candidate_id)},
            {"$set": {"status": CandidateStatus.PENDING_REVIEW, "updated_at": datetime.utcnow()}}
        )


async def route_candidate(candidate_id: str, workflow_id: str, score: float, confidence: float, settings):
    """Route candidate based on AI score and confidence thresholds."""
    db = get_database()

    await update_workflow_stage(workflow_id, WorkflowStage.ROUTING_DECISION,
                               f"Score={score}, Confidence={confidence}")

    if confidence < settings.confidence_threshold:
        # Low confidence → HR review required
        status = CandidateStatus.PENDING_REVIEW
        stage = WorkflowStage.HR_REVIEW
        detail = "Low AI confidence - routed to HR review"
    elif score >= 70:
        # High score → shortlisted
        status = CandidateStatus.SHORTLISTED
        stage = WorkflowStage.APPROVED
        detail = "Auto-shortlisted based on high score"
    elif score <= settings.auto_reject_threshold * 100:
        # Very low score → auto-reject
        status = CandidateStatus.REJECTED
        stage = WorkflowStage.REJECTED
        detail = "Auto-rejected based on low score"
    else:
        # Medium score → HR review
        status = CandidateStatus.PENDING_REVIEW
        stage = WorkflowStage.HR_REVIEW
        detail = "Medium score - routed to HR review"

    await db.candidates.update_one(
        {"_id": ObjectId(candidate_id)},
        {"$set": {"status": status, "updated_at": datetime.utcnow()}}
    )
    await update_workflow_stage(workflow_id, stage, detail)

    # Trigger UiPath automation for email/scheduling
    if status == CandidateStatus.SHORTLISTED:
        await trigger_uipath_action(candidate_id, "send_shortlist_email")
    elif status == CandidateStatus.REJECTED:
        await trigger_uipath_action(candidate_id, "send_rejection_email")

    # Trigger email via SMTP as fallback
    from app.services.email_service import send_status_email
    await send_status_email(candidate_id, status)


async def handle_hr_decision(candidate_id: str, decision: str):
    """Process HR decision and trigger downstream actions."""
    db = get_database()
    candidate = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not candidate or not candidate.get("workflow_id"):
        return

    workflow_id = candidate["workflow_id"]

    if decision == "approve":
        await update_workflow_stage(workflow_id, WorkflowStage.APPROVED, "HR approved candidate")
        await trigger_uipath_action(candidate_id, "send_shortlist_email")
        from app.services.email_service import send_status_email
        await send_status_email(candidate_id, CandidateStatus.SHORTLISTED)
    elif decision == "reject":
        await update_workflow_stage(workflow_id, WorkflowStage.REJECTED, "HR rejected candidate")
        from app.services.email_service import send_status_email
        await send_status_email(candidate_id, CandidateStatus.REJECTED)
    elif decision == "escalate":
        await update_workflow_stage(workflow_id, WorkflowStage.ESCALATED, "HR escalated to senior review")


async def trigger_uipath_action(candidate_id: str, action: str):
    """Trigger UiPath Orchestrator to execute automation."""
    settings = get_settings()
    if not settings.uipath_orchestrator_url:
        return  # Skip if UiPath not configured

    import httpx
    try:
        # Get UiPath auth token
        async with httpx.AsyncClient() as client:
            auth_resp = await client.post(
                f"{settings.uipath_orchestrator_url}/identity_/connect/token",
                data={
                    "grant_type": "client_credentials",
                    "client_id": settings.uipath_client_id,
                    "client_secret": settings.uipath_client_secret,
                    "scope": "OR.Jobs OR.Execution"
                }
            )
            token = auth_resp.json().get("access_token", "")

            # Start job in UiPath
            await client.post(
                f"{settings.uipath_orchestrator_url}/{settings.uipath_tenant}/orchestrator_/odata/Jobs/UiPath.Server.Configuration.OData.StartJobs",
                headers={"Authorization": f"Bearer {token}"},
                json={
                    "startInfo": {
                        "ReleaseKey": action,
                        "Strategy": "Specific",
                        "InputArguments": json.dumps({"candidate_id": candidate_id, "action": action})
                    }
                }
            )
    except Exception:
        pass  # Log but don't fail the workflow


async def update_workflow_stage(workflow_id: str, stage: WorkflowStage, details: str = ""):
    db = get_database()
    event = WorkflowEvent(stage=stage, details=details)
    await db.workflows.update_one(
        {"_id": ObjectId(workflow_id)},
        {"$set": {"current_stage": stage},
         "$push": {"events": event.model_dump()}}
    )


import json
