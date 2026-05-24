# UiPath Maestro BPMN - Workflow Architecture

## Overview

This document describes the UiPath Maestro BPMN orchestration layer for the AI Resume Screening & Hiring Workflow Orchestrator.

UiPath serves as the **central execution and orchestration platform**, coordinating:
- AI agent invocations
- Human-in-the-loop approvals
- Email automation
- Exception handling
- Process state management

---

## BPMN Workflow Stages

```
┌─────────────┐    ┌──────────────┐    ┌─────────────────┐    ┌──────────────────┐
│   Resume    │───▶│  Store in    │───▶│  AI Analysis    │───▶│  AI Evaluation   │
│  Uploaded   │    │  Database    │    │  Agent          │    │  & Scoring       │
└─────────────┘    └──────────────┘    └─────────────────┘    └──────────────────┘
                                                                       │
                                                              ┌────────┴────────┐
                                                              │  Confidence     │
                                                              │  Gateway        │
                                                              └────────┬────────┘
                                                    ┌──────────────────┼──────────────────┐
                                                    │                  │                  │
                                              confidence≥0.7    confidence<0.7            │
                                                    │                  │                  │
                                           ┌────────┴────────┐  ┌─────┴──────┐          │
                                           │  Score Gateway  │  │  HR Review │          │
                                           └────────┬────────┘  └─────┬──────┘          │
                                      ┌─────────────┼─────────┐       │                  │
                                      │             │         │  ┌────┴─────┐            │
                                 score≥70     30<s<70    s≤30  │  │HR Decision│           │
                                      │             │         │  └────┬─────┘            │
                                      ▼             ▼         ▼       │                  │
                               ┌──────────┐  ┌──────────┐ ┌────────┐ ├─Approve──▶Shortlist
                               │Shortlist │  │HR Review │ │Reject  │ ├─Reject───▶Reject
                               │  Email   │  │          │ │ Email  │ └─Escalate─▶Escalate
                               └────┬─────┘  └──────────┘ └───┬────┘
                                    │                          │
                               ┌────┴─────┐              ┌────┴─────┐
                               │Schedule  │              │  End:    │
                               │Interview │              │ Rejected │
                               └────┬─────┘              └──────────┘
                                    │
                               ┌────┴──────┐
                               │   End:    │
                               │Shortlisted│
                               └───────────┘
```

---

## UiPath Integration Points

### 1. Orchestrator API Triggers
The backend triggers UiPath jobs via the Orchestrator REST API:
- `POST /odata/Jobs/UiPath.Server.Configuration.OData.StartJobs`
- Authentication via Client Credentials OAuth2

### 2. UiPath Processes (Robots)

| Process Name | Type | Description |
|---|---|---|
| `ResumeScreening_Main` | Orchestration | Main BPMN process in Maestro |
| `SendShortlistEmail` | Automation | Sends shortlist notification |
| `SendRejectionEmail` | Automation | Sends rejection notification |
| `ScheduleInterview` | Automation | Creates calendar invite |
| `EscalateToSeniorHR` | Automation | Notifies senior HR team |

### 3. Action Center (Human-in-the-Loop)
- UiPath Action Center handles HR approval tasks
- Tasks created when AI confidence < threshold
- HR can Approve / Reject / Escalate from Action Center or Dashboard

### 4. Queues
- `ResumeProcessingQueue` - Incoming resumes for processing
- `EmailNotificationQueue` - Outbound email tasks
- `InterviewSchedulingQueue` - Interview scheduling tasks

---

## Maestro BPMN Configuration

### Process Variables
| Variable | Type | Description |
|---|---|---|
| `candidate_id` | String | Unique candidate identifier |
| `job_id` | String | Target job posting ID |
| `ai_score` | Float | AI evaluation score (0-100) |
| `ai_confidence` | Float | AI confidence level (0-1) |
| `hr_decision` | String | HR decision (approve/reject/escalate) |
| `recommendation` | String | AI recommendation |

### Decision Rules
| Condition | Action |
|---|---|
| `confidence >= 0.7 AND score >= 70` | Auto-shortlist |
| `confidence >= 0.7 AND score <= 30` | Auto-reject |
| `confidence >= 0.7 AND 30 < score < 70` | Route to HR |
| `confidence < 0.7` | Always route to HR |

### Exception Handling
- **AI Failure**: Route to HR review with error flag
- **Email Failure**: Retry 3 times, then queue for manual send
- **Timeout**: Escalate after 48 hours without HR decision

---

## Setup in UiPath Automation Cloud

1. Import `hiring-workflow.bpmn` into UiPath Maestro
2. Configure process variables and decision gateways
3. Link service tasks to published automation packages
4. Configure Action Center for HR review tasks
5. Set up Orchestrator queues for async processing
6. Configure OAuth2 credentials for API integration
