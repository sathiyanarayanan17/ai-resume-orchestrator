import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getCandidate, submitDecision, getWorkflow } from '../api'
import { CheckCircle, XCircle, AlertTriangle, Mail, Phone, Briefcase, GraduationCap, Shield, Zap } from 'lucide-react'

export default function CandidateDetail() {
  const { id } = useParams()
  const [candidate, setCandidate] = useState(null)
  const [workflow, setWorkflow] = useState(null)
  const [notes, setNotes] = useState('')
  const [deciding, setDeciding] = useState(false)

  useEffect(() => {
    getCandidate(id).then(r => setCandidate(r.data))
    getWorkflow(id).then(r => setWorkflow(r.data)).catch(() => {})
  }, [id])

  const handleDecision = async (decision) => {
    setDeciding(true)
    await submitDecision(id, decision, notes)
    const res = await getCandidate(id)
    setCandidate(res.data)
    setDeciding(false)
  }

  if (!candidate) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const { profile, analysis } = candidate

  return (
    <div className="p-8 max-w-6xl mx-auto animate-slide-up">
      {/* Header */}
      <div className="glass-card mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xl font-bold shadow-lg shadow-blue-500/20">
            {(profile?.name || '?')[0]}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{profile?.name || 'Unknown'}</h2>
            <div className="flex gap-4 text-sm text-slate-400 mt-1">
              {profile?.email && <span className="flex items-center gap-1.5"><Mail size={13} />{profile.email}</span>}
              {profile?.phone && <span className="flex items-center gap-1.5"><Phone size={13} />{profile.phone}</span>}
            </div>
          </div>
        </div>
        {analysis && (
          <div className="text-right">
            <div className={`text-4xl font-bold ${analysis.score >= 70 ? 'text-emerald-400' : analysis.score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
              {analysis.score}<span className="text-lg text-slate-500">%</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">AI Score</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {analysis && <AnalysisCard analysis={analysis} />}
          {profile?.skills?.length > 0 && <SkillsCard skills={profile.skills} matchedKeywords={analysis?.keyword_matches} />}
          {profile?.experience?.length > 0 && <ExperienceCard experience={profile.experience} />}
          {profile?.education?.length > 0 && <EducationCard education={profile.education} />}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {candidate.status === 'pending_review' && (
            <DecisionPanel notes={notes} setNotes={setNotes} deciding={deciding} onDecision={handleDecision} />
          )}
          <StatusCard candidate={candidate} />
          {workflow && <WorkflowTimeline workflow={workflow} />}
        </div>
      </div>
    </div>
  )
}

function AnalysisCard({ analysis }) {
  return (
    <div className="glass-card">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} className="text-violet-400" />
        <h3 className="font-semibold text-sm">AI Analysis</h3>
      </div>
      <p className="text-sm text-slate-300 mb-5 leading-relaxed">{analysis.summary}</p>
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-emerald-400 mb-2">Strengths</h4>
          <ul className="space-y-1.5">
            {analysis.strengths?.map((s, i) => <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5"><span className="text-emerald-400 mt-0.5">✓</span>{s}</li>)}
          </ul>
        </div>
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-red-400 mb-2">Weaknesses</h4>
          <ul className="space-y-1.5">
            {analysis.weaknesses?.map((w, i) => <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5"><span className="text-red-400 mt-0.5">✗</span>{w}</li>)}
          </ul>
        </div>
      </div>
      {analysis.risk_flags?.length > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 mb-4">
          <h4 className="text-xs font-semibold text-amber-400 mb-2 flex items-center gap-1.5"><Shield size={12} />Risk Flags</h4>
          <div className="flex flex-wrap gap-2">
            {analysis.risk_flags.map((f, i) => <span key={i} className="text-xs text-amber-300 bg-amber-500/10 px-2 py-1 rounded-lg">⚠ {f}</span>)}
          </div>
        </div>
      )}
      <div className="flex gap-6 text-xs text-slate-500 pt-3 border-t border-white/5">
        <span>Confidence: <strong className="text-slate-300">{(analysis.confidence * 100).toFixed(0)}%</strong></span>
        <span>Job Match: <strong className="text-slate-300">{analysis.job_match_score}%</strong></span>
        <span>Rec: <strong className="text-blue-400">{analysis.recommendation}</strong></span>
      </div>
    </div>
  )
}

function SkillsCard({ skills, matchedKeywords = [] }) {
  return (
    <div className="glass-card">
      <h3 className="font-semibold text-sm mb-4">Skills</h3>
      <div className="flex flex-wrap gap-2">
        {skills.map((s, i) => {
          const matched = matchedKeywords.some(k => k.toLowerCase() === s.toLowerCase())
          return (
            <span key={i} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              matched ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-white/5 text-slate-400 border border-white/5'
            }`}>{s}</span>
          )
        })}
      </div>
    </div>
  )
}

function ExperienceCard({ experience }) {
  return (
    <div className="glass-card">
      <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Briefcase size={14} className="text-blue-400" />Experience</h3>
      <div className="space-y-4">
        {experience.map((exp, i) => (
          <div key={i} className="relative pl-5 border-l border-blue-500/20">
            <div className="absolute left-[-4px] top-1 w-2 h-2 rounded-full bg-blue-500" />
            <div className="font-medium text-sm text-white">{exp.title}</div>
            <div className="text-xs text-slate-500 mt-0.5">{exp.company} • {exp.duration}</div>
            {exp.description && <p className="text-xs text-slate-400 mt-1">{exp.description}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}

function EducationCard({ education }) {
  return (
    <div className="glass-card">
      <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><GraduationCap size={14} className="text-violet-400" />Education</h3>
      {education.map((edu, i) => (
        <div key={i} className="text-sm mb-2">
          <span className="font-medium text-white">{edu.degree}</span>
          <span className="text-slate-500"> — {edu.institution} ({edu.year})</span>
        </div>
      ))}
    </div>
  )
}

function DecisionPanel({ notes, setNotes, deciding, onDecision }) {
  return (
    <div className="glass-card border-amber-500/20">
      <h3 className="font-semibold text-sm mb-4 text-amber-400">⚡ HR Decision Required</h3>
      <textarea value={notes} onChange={e => setNotes(e.target.value)}
        placeholder="Add notes (optional)"
        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white mb-4 h-24 resize-none focus:outline-none focus:border-blue-500/50 placeholder-slate-600" />
      <div className="space-y-2">
        <button onClick={() => onDecision('approve')} disabled={deciding}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-40">
          <CheckCircle size={15} />Approve & Shortlist
        </button>
        <button onClick={() => onDecision('reject')} disabled={deciding}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-40">
          <XCircle size={15} />Reject
        </button>
        <button onClick={() => onDecision('escalate')} disabled={deciding}
          className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-40">
          <AlertTriangle size={15} />Escalate to Senior HR
        </button>
      </div>
    </div>
  )
}

function StatusCard({ candidate }) {
  const st = {
    shortlisted: 'text-emerald-400 bg-emerald-500/10',
    rejected: 'text-red-400 bg-red-500/10',
    pending_review: 'text-amber-400 bg-amber-500/10',
    processing: 'text-blue-400 bg-blue-500/10',
  }
  return (
    <div className="glass-card">
      <h3 className="font-semibold text-sm mb-3">Current Status</h3>
      <span className={`inline-block px-3 py-1.5 rounded-lg text-xs font-medium ${st[candidate.status] || 'text-slate-400 bg-white/5'}`}>
        {candidate.status?.replace('_', ' ')}
      </span>
      {candidate.hr_decision && <div className="mt-3 text-xs text-slate-400">HR Decision: <strong className="text-white">{candidate.hr_decision}</strong></div>}
      {candidate.hr_notes && <div className="mt-2 text-xs text-slate-500 italic border-l-2 border-white/10 pl-3">"{candidate.hr_notes}"</div>}
    </div>
  )
}

function WorkflowTimeline({ workflow }) {
  return (
    <div className="glass-card">
      <h3 className="font-semibold text-sm mb-4">Workflow Timeline</h3>
      <div className="space-y-4">
        {workflow.events?.map((ev, i) => (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/10" />
              {i < workflow.events.length - 1 && <div className="w-px flex-1 bg-white/5 mt-1" />}
            </div>
            <div className="pb-4">
              <div className="text-xs font-medium text-slate-300">{ev.stage?.replace(/_/g, ' ')}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">{ev.details}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
