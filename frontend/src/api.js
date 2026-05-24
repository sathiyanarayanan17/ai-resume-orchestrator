import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const uploadResume = (file, jobId) => {
  const form = new FormData()
  form.append('file', file)
  form.append('job_id', jobId)
  return api.post('/uploads/resume', form)
}

export const getCandidates = (params) => api.get('/candidates', { params })
export const getCandidate = (id) => api.get(`/candidates/${id}`)
export const submitDecision = (id, decision, notes) =>
  api.patch(`/candidates/${id}/decision`, null, { params: { decision, notes } })

export const getDashboardStats = () => api.get('/dashboard/stats')
export const getPipeline = () => api.get('/dashboard/pipeline')
export const getRecentActivity = () => api.get('/dashboard/recent')

export const getJobs = () => api.get('/jobs')
export const createJob = (data) => api.post('/jobs', data)

export const getWorkflow = (candidateId) => api.get(`/workflows/${candidateId}`)
