import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, Upload, Users, GitBranch, Briefcase, Sparkles } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import ResumeUpload from './pages/ResumeUpload'
import Candidates from './pages/Candidates'
import CandidateDetail from './pages/CandidateDetail'
import WorkflowView from './pages/WorkflowView'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/upload', icon: Upload, label: 'Upload Resume' },
  { to: '/candidates', icon: Users, label: 'Candidates' },
  { to: '/workflow', icon: GitBranch, label: 'Workflows' },
]

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 bg-slate-900/80 backdrop-blur-xl border-r border-white/5 flex flex-col">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Briefcase size={20} />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">HireFlow AI</h1>
                <p className="text-[11px] text-slate-500 font-medium">UiPath Maestro BPMN</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-3 space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} end
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/20 text-white border border-blue-500/20 shadow-lg shadow-blue-500/5'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`
                }>
                <Icon size={18} />{label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 m-3 rounded-xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 border border-blue-500/10">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Sparkles size={14} className="text-blue-400" />
              <span>AI-Powered Orchestration</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-slate-950">
          <div className="animate-fade-in">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<ResumeUpload />} />
              <Route path="/candidates" element={<Candidates />} />
              <Route path="/candidates/:id" element={<CandidateDetail />} />
              <Route path="/workflow" element={<WorkflowView />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
