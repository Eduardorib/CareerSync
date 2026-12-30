import { request } from '@/lib/api'

export type Stage =
  | 'interest'
  | 'applied'
  | 'screening'
  | 'interview'
  | 'technical_test'
  | 'offer'
  | 'closed'

export type ClosingReason = 'hired' | 'rejected' | 'withdrawn' | 'no_response'

export type ApplicationSummary = {
  id: string
  company: string
  role: string
  source: string | null
  url: string | null
  applied_on: string | null
  stage: Stage
  closing_reason: ClosingReason | null
  stage_changed_at: string
}

export type Application = ApplicationSummary & { job_description: string | null }

export type ApplicationFields = Pick<
  Application,
  'company' | 'role' | 'source' | 'url' | 'applied_on' | 'job_description'
>

export type NewApplication = ApplicationFields & {
  stage: Stage
  closing_reason: ClosingReason | null
}

export const listApplications = () => request<ApplicationSummary[]>('/api/applications')
export const getApplication = (id: string) =>
  request<Application>(`/api/applications/${encodeURIComponent(id)}`)
export const createApplication = (data: NewApplication) =>
  request<Application>('/api/applications', 'POST', data)
export const updateApplication = (id: string, data: ApplicationFields) =>
  request<Application>(`/api/applications/${encodeURIComponent(id)}`, 'PATCH', data)
export const deleteApplication = (id: string) =>
  request<void>(`/api/applications/${encodeURIComponent(id)}`, 'DELETE')
export const listSources = () => request<string[]>('/api/sources')
