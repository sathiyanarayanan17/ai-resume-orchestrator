import { useState, useEffect, useRef } from 'react'
import { uploadResume, getJobs } from '../api'
import { Upload, FileText, CheckCircle, AlertCircle, Sparkles, UploadCloud } from 'lucide-react'

export default function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [jobId, setJobId] = useState('')
  const [jobs, setJobs] = useState([])
  const [status, setStatus] = useState(null)
  const [result, setResult] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef()

  useEffect(() => { getJobs().then(r => setJobs(r.data)).catch(() => {}) }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f?.name.endsWith('.pdf')) setFile(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return
    setStatus('uploading')
    try {
      const res = await uploadResume(file, jobId)
      setResult(res.data)
      setStatus('success')
      setFile(null)
    } catch (err) {
      setResult(err.response?.data?.detail || 'Upload failed')
      setStatus('error')
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto animate-slide-up">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Upload Resume</h2>
        <p className="text-slate-500 mt-1">Upload a candidate's resume to trigger the AI screening workflow</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Job Position</label>
          <select value={jobId} onChange={e => setJobId(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition">
            <option value="" className="bg-slate-900">General Application</option>
            {jobs.map(j => <option key={j.id} value={j.id} className="bg-slate-900">{j.title}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Resume (PDF)</label>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
              dragOver ? 'border-blue-500 bg-blue-500/5 scale-[1.02]' :
              file ? 'border-emerald-500/50 bg-emerald-500/5' :
              'border-white/10 hover:border-white/20 hover:bg-white/5'
            }`}>
            {file ? (
              <div className="flex flex-col items-center gap-2 text-emerald-400">
                <FileText size={32} />
                <span className="text-sm font-medium">{file.name}</span>
                <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</span>
              </div>
            ) : (
              <div className="text-slate-500">
                <UploadCloud size={40} className="mx-auto mb-3 text-slate-600" />
                <p className="text-sm font-medium">Drag & drop your PDF here</p>
                <p className="text-xs mt-1 text-slate-600">or click to browse</p>
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept=".pdf" className="hidden"
            onChange={e => setFile(e.target.files[0])} />
        </div>

        <button type="submit" disabled={!file || status === 'uploading'}
          className="w-full py-3.5 rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20">
          {status === 'uploading' ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
          ) : (
            <><Sparkles size={16} /> Upload & Start AI Screening</>
          )}
        </button>

        {status === 'success' && (
          <div className="flex items-center gap-3 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl animate-fade-in">
            <CheckCircle size={18} />
            <span className="text-sm">Resume uploaded! Workflow initiated. ID: <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded">{result?.candidate_id}</code></span>
          </div>
        )}
        {status === 'error' && (
          <div className="flex items-center gap-3 text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-xl animate-fade-in">
            <AlertCircle size={18} />
            <span className="text-sm">{typeof result === 'string' ? result : 'Upload failed'}</span>
          </div>
        )}
      </form>
    </div>
  )
}
