import { useState, useEffect } from 'react'
import { getCandidates } from '../api'
import { useNavigate } from 'react-router-dom'
import { Search, Filter } from 'lucide-react'

const statusConfig = {
  shortlisted: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  rejected: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
  pending_review: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' },
  processing: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' },
  uploaded: { bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-400' },
  analyzed: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-400' },
}

export default function Candidates() {
  const [candidates, setCandidates] = useState([])
  const [filter, setFilter] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const params = filter ? { status: filter } : {}
    getCandidates(params).then(r => setCandidates(r.data)).catch(() => {})
  }, [filter])

  return (
    <div className="p-8 animate-slide-up">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Candidates</h2>
          <p className="text-slate-500 mt-1">Manage and review all applicants</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <select value={filter} onChange={e => setFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50 appearance-none cursor-pointer">
              <option value="" className="bg-slate-900">All Status</option>
              <option value="shortlisted" className="bg-slate-900">Shortlisted</option>
              <option value="rejected" className="bg-slate-900">Rejected</option>
              <option value="pending_review" className="bg-slate-900">Pending Review</option>
              <option value="processing" className="bg-slate-900">Processing</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card !p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              <th className="text-left px-6 py-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Candidate</th>
              <th className="text-left px-6 py-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Email</th>
              <th className="text-left px-6 py-4 font-medium text-slate-500 text-xs uppercase tracking-wider">AI Score</th>
              <th className="text-left px-6 py-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c, i) => {
              const st = statusConfig[c.status] || statusConfig.uploaded
              return (
                <tr key={c.id} onClick={() => navigate(`/candidates/${c.id}`)}
                  className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors animate-fade-in"
                  style={{ animationDelay: `${i * 40}ms` }}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                        {(c.profile?.name || '?')[0]}
                      </div>
                      <span className="font-medium text-white">{c.profile?.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{c.profile?.email || '—'}</td>
                  <td className="px-6 py-4">
                    {c.analysis?.score != null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className={`h-full rounded-full ${c.analysis.score >= 70 ? 'bg-emerald-400' : c.analysis.score >= 40 ? 'bg-amber-400' : 'bg-red-400'}`}
                            style={{ width: `${c.analysis.score}%` }} />
                        </div>
                        <span className={`font-semibold text-xs ${c.analysis.score >= 70 ? 'text-emerald-400' : c.analysis.score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                          {c.analysis.score}
                        </span>
                      </div>
                    ) : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${st.bg} ${st.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {c.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              )
            })}
            {candidates.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-16 text-center text-slate-600">No candidates found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
