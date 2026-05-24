import { useState, useEffect } from 'react'
import { getDashboardStats, getPipeline, getRecentActivity } from '../api'
import { Users, CheckCircle, XCircle, Clock, TrendingUp, Activity, ArrowUpRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [pipeline, setPipeline] = useState([])
  const [recent, setRecent] = useState([])

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data))
    getPipeline().then(r => setPipeline(r.data))
    getRecentActivity().then(r => setRecent(r.data))
  }, [])

  if (!stats) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const statCards = [
    { label: 'Total Applications', value: stats.total_applications, icon: Users, gradient: 'from-blue-500 to-blue-600' },
    { label: 'Shortlisted', value: stats.shortlisted, icon: CheckCircle, gradient: 'from-emerald-500 to-green-600' },
    { label: 'Rejected', value: stats.rejected, icon: XCircle, gradient: 'from-red-500 to-rose-600' },
    { label: 'Pending Review', value: stats.pending_review, icon: Clock, gradient: 'from-amber-500 to-orange-600' },
    { label: 'Avg AI Score', value: stats.average_ai_score, icon: TrendingUp, gradient: 'from-violet-500 to-purple-600' },
    { label: 'Processing', value: stats.processing, icon: Activity, gradient: 'from-cyan-500 to-teal-600' },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-slate-500 mt-1">Real-time overview of your AI-powered hiring pipeline</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, gradient }, i) => (
          <div key={label} className="glass-card animate-slide-up group hover:border-white/20 transition-all duration-300" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
              <Icon size={16} className="text-white" />
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="font-semibold mb-6 text-sm text-slate-300">Pipeline Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={pipeline}>
              <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
              <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-6 text-sm text-slate-300">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pipeline} dataKey="count" nameKey="stage" cx="50%" cy="50%" outerRadius={85} innerRadius={50} strokeWidth={0}>
                {pipeline.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {pipeline.map((p, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                {p.stage}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-sm text-slate-300">Recent Activity</h3>
          <span className="text-[11px] text-slate-500">{recent.length} entries</span>
        </div>
        <div className="space-y-1">
          {recent.map(c => (
            <div key={c.id} className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                  {(c.profile?.name || '?')[0]}
                </div>
                <div>
                  <span className="font-medium text-sm">{c.profile?.name || 'Processing...'}</span>
                  <span className="ml-3 text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400">{c.status?.replace('_', ' ')}</span>
                </div>
              </div>
              {c.analysis?.score != null && (
                <span className={`text-sm font-bold ${c.analysis.score >= 70 ? 'text-emerald-400' : c.analysis.score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                  {c.analysis.score}%
                </span>
              )}
            </div>
          ))}
          {recent.length === 0 && <p className="text-slate-600 text-sm text-center py-8">No activity yet. Upload a resume to get started.</p>}
        </div>
      </div>
    </div>
  )
}
