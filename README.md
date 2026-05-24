# 🤖 AI Resume Screening & Hiring Workflow Orchestrator

> Enterprise-grade agentic workflow platform for automated hiring pipeline using AI agents, UiPath Maestro BPMN orchestration, and human-in-the-loop approvals.

**UiPath AgentHack 2025 — Track 2: Maestro BPMN**

---

## 🎯 Problem Statement

HR teams manually screen hundreds of resumes, shortlist candidates, send emails, schedule interviews, and track candidate status. This process is repetitive, slow, and error-prone.

**Our solution** automates 80% of the screening pipeline while keeping HR in control for final decisions through intelligent confidence-based routing.

---

## 🏗️ Architecture

```
┌──────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────────────┐
│   Frontend   │────▶│   Backend    │────▶│   AI Agent      │────▶│  UiPath Maestro BPMN │
│  React + TW  │     │   FastAPI    │     │  Gemini/OpenAI  │     │   Orchestration      │
└──────────────┘     └──────────────┘     └─────────────────┘     └──────────────────────┘
       │                    │                      │                         │
       │                    ▼                      │                         ▼
       │              ┌──────────┐                 │                 ┌──────────────┐
       │              │ MongoDB  │                 │                 │ Action Center│
       │              └──────────┘                 │                 │ (HR Review)  │
       │                                           │                 └──────────────┘
       │                                           │                         │
       ▼                                           ▼                         ▼
┌──────────────┐                          ┌──────────────┐          ┌──────────────┐
│  Dashboard   │                          │  Email/SMTP  │          │  Automation  │
│  Real-time   │                          │  Notifications│         │  Execution   │
└──────────────┘                          └──────────────┘          └──────────────┘
```

**Flow:** User → Frontend → Backend → AI Agent → UiPath Maestro BPMN → Human Approval → Automation → Dashboard

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧠 AI Resume Analysis | Gemini-powered extraction of skills, experience, education, projects |
| 📊 Intelligent Scoring | AI evaluates candidates against job requirements (0-100 score) |
| 🔀 Confidence Routing | Auto-route based on AI confidence: high→auto-decide, low→HR review |
| 👤 Human-in-the-Loop | HR can approve, reject, or escalate any candidate |
| 📧 Automated Emails | Shortlist, rejection, and interview scheduling notifications |
| 📈 Real-time Dashboard | Pipeline visualization, stats, charts, activity feed |
| 🔄 BPMN Orchestration | Full UiPath Maestro BPMN workflow with decision gateways |
| ⚠️ Exception Handling | Error recovery, escalation paths, retry mechanisms |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Recharts, Lucide Icons |
| Backend | Python FastAPI, Motor (async MongoDB), PyPDF2 |
| AI | Google Gemini 1.5 Flash, Structured JSON extraction |
| Database | MongoDB with validation schemas |
| Orchestration | UiPath Maestro BPMN, Orchestrator API |
| Email | aiosmtplib, Gmail SMTP |
| DevOps | Vite, uvicorn, environment-based config |

---

## 📁 Project Structure

```
ai-resume-orchestrator/
├── frontend/                    # React + Tailwind UI
│   ├── src/
│   │   ├── App.jsx             # Main app with sidebar navigation
│   │   ├── api.js              # API client
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Stats, charts, activity feed
│   │   │   ├── ResumeUpload.jsx# PDF upload with job selection
│   │   │   ├── Candidates.jsx  # Filterable candidate table
│   │   │   ├── CandidateDetail.jsx # AI analysis + HR decision panel
│   │   │   └── WorkflowView.jsx# BPMN workflow monitor
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── backend/                     # FastAPI application
│   ├── app/
│   │   ├── main.py             # FastAPI app entry point
│   │   ├── config.py           # Environment configuration
│   │   ├── database/
│   │   │   └── connection.py   # MongoDB async connection
│   │   ├── models/
│   │   │   ├── candidate.py    # Candidate, AIAnalysis, Profile models
│   │   │   ├── job.py          # Job posting models
│   │   │   └── workflow.py     # Workflow state models
│   │   ├── routes/
│   │   │   ├── uploads.py      # Resume upload + PDF parsing
│   │   │   ├── candidates.py   # CRUD + HR decision endpoint
│   │   │   ├── workflows.py    # Workflow tracking
│   │   │   ├── jobs.py         # Job management
│   │   │   └── dashboard.py    # Analytics & stats
│   │   └── services/
│   │       ├── ai_agent.py     # Gemini AI resume analysis
│   │       ├── workflow_engine.py # Orchestration logic
│   │       └── email_service.py# SMTP notifications
│   ├── requirements.txt
│   └── .env.example
├── uipath-workflows/            # UiPath Maestro BPMN
│   ├── bpmn/
│   │   └── hiring-workflow.bpmn # Complete BPMN process definition
│   ├── Main.xaml               # UiPath orchestration entry point
│   ├── project.json            # UiPath project manifest
│   └── README.md               # Workflow documentation
├── database/
│   ├── schemas.py              # MongoDB validation schemas + indexes
│   └── seed.py                 # Sample job postings seed data
└── README.md                   # This file
```

---

## 🔄 BPMN Workflow

The hiring workflow is orchestrated via UiPath Maestro BPMN:

```
Resume Upload → Store → AI Analysis → AI Scoring → Confidence Gateway
                                                         │
                                          ┌──────────────┼──────────────┐
                                     High Confidence              Low Confidence
                                          │                            │
                                    Score Gateway                 HR Review
                                     │    │    │                      │
                                  ≥70  30-70  ≤30              ┌─────┼─────┐
                                   │     │     │            Approve Reject Escalate
                                   ▼     ▼     ▼               │      │      │
                              Shortlist  HR   Reject         Email  Email  Senior HR
                               Email   Review  Email
                                   │
                              Schedule
                              Interview
```

### Decision Rules

| Condition | Action |
|-----------|--------|
| Confidence ≥ 0.7 AND Score ≥ 70 | Auto-shortlist + email |
| Confidence ≥ 0.7 AND Score ≤ 30 | Auto-reject + email |
| Confidence ≥ 0.7 AND 30 < Score < 70 | Route to HR review |
| Confidence < 0.7 | Always route to HR review |

---

## 🚀 Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API key
- UiPath Automation Cloud account (for full orchestration)

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your API keys and MongoDB URL

# Start server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### Database Setup

```bash
cd database
python seed.py    # Seeds sample job postings
```

### UiPath Setup

1. Import `uipath-workflows/bpmn/hiring-workflow.bpmn` into UiPath Maestro
2. Configure Orchestrator connection in `.env`
3. Publish automation packages to Orchestrator
4. Link BPMN service tasks to published processes

---

## 🖥️ Screenshots

> Place screenshots in `/screenshots/` directory

- `dashboard.png` - Main hiring dashboard with stats and charts
- `upload.png` - Resume upload interface
- `candidates.png` - Candidate list with filters
- `candidate-detail.png` - AI analysis and HR decision panel
- `workflow.png` - BPMN workflow execution monitor

---

## 🔮 Future Improvements

- [ ] Multi-language resume support
- [ ] Video interview scheduling integration
- [ ] Slack/Teams notifications
- [ ] Batch resume processing
- [ ] Advanced duplicate detection with embeddings
- [ ] Custom scoring rubrics per job
- [ ] Analytics export (PDF/Excel)
- [ ] Role-based access control
- [ ] Audit trail and compliance logging
- [ ] Integration with ATS platforms (Greenhouse, Lever)

---

## 📄 License

MIT License — Built for UiPath AgentHack 2025
