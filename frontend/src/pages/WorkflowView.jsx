import { useState, useEffect } from 'react'
import { GitBranch, CheckCircle, XCircle, Clock, AlertTriangle, Zap } from 'lucide-react'
import axios from 'axios'

const stageConfig = {
  initiated: { icon: Zap, color: 'text-slate-400', bg: 'bg-slate-500' },
  resume_uploaded: { icon: CheckCircle, color: 'text-blue-400', bg: 'bg-blue-500' },
  ai_processing: { icon: Zap, color: 'text-violet-400', bg: 'bg-violet-500' },
  ai_complete: { icon: CheckCircle, color: 'text-violet-400', bg: 'bg-violet-500' },
  routing_decision: { icon: GitBranch, color: 'text-cyan-400', bg: 'bg-cyan-500' },
  hr_review: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500' },
  approved: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500' },
  rejected: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500' },
  escalated: { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-500' },
  error: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500' },
}

export default function WorkflowView() {
  const [workflows, setWorkflows] = useState([])

  useEffect(() => {
    axios.get('/api/workflows').then(r => setWorkflows(r.data)).catch(() => {})
  }, [])

  return (
    <div className="p-8 animate-slide-up">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <GitBranch size={28} className="text-blue-400" />Workflow Monitor
        </h2>
        <p className="text-slate-500 mt-1">Track BPMN workflow execution across all candidates</p>
      </div>

      <div className="space-y-4">
        {workflows.map((wf, i) => {
          const cfg = stageConfig[wf.current_stage] || stageConfig.initiated
          const StageIcon = cfg.icon
          return (
            <div key={wf.id} className="glass-card animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${cfg.bg}/20 flex items-center justify-center`}>
                    <StageIcon size={16} className={cfg.color} />
                  </div>
                  <div>
                    <span className="text-sm font-medium">Candidate: <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded">{wf.candidate_id}</code></span>
                    <div className={`text-xs mt-0.5 ${cfg.color}`}>{wf.current_stage?.replace(/_/g, ' ')}</div>
                  </div>
                </div>
                <span className="text-[11px] text-slate-600">{new Date(wf.created_at).toLocaleString()}</span>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-1 mb-3">
                {wf.events?.map((ev, j) => {
                  const evCfg = stageConfig[ev.stage] || stageConfig.initiated
                  return (
                    <div key={j} className="flex items-center flex-1">
                      <div className={`w-3 h-3 rounded-full ${evCfg.bg} shadow-lg shadow-${evCfg.bg}/20`} title={`${ev.stage}: ${ev.details}`} />
                      {j < wf.events.length - 1 && <div className="flex-1 h-0.5 bg-white/10 mx-0.5" />}
                    </div>
                  )
                })}
              </div>

              {wf.events?.length > 0 && (
                <div className="text-[11px] text-slate-500 bg-white/5 rounded-lg px-3 py-2">
                  Latest: <span className="text-slate-300">{wf.events[wf.events.length - 1]?.stage?.replace(/_/g, ' ')}</span> — {wf.events[wf.events.length - 1]?.details}
                </div>
              )}
            </div>
          )
        })}
        {workflows.length === 0 && (
          <div className="glass-card text-center py-16">
            <GitBranch size={40} className="mx-auto text-slate-700 mb-3" />
            <p className="text-slate-600">No workflows yet. Upload a resume to start.</p>
          </div>
        )}
      </div>
    </div>
  )
}
