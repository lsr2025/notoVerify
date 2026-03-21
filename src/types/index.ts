export type Role = 'data_capture' | 'analyst' | 'manager' | 'admin'

export type SectorCode =
  | 'Generic DTI'
  | 'Construction'
  | 'ICT'
  | 'Agricultural'
  | 'Financial Services'

export type SubmissionStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'archived'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar?: string
}

export interface Entity {
  id: string
  name: string
  registrationNumber: string
  sectorCode: SectorCode
  financialYearEnd: string
  createdAt: string
  createdBy: string
}

export interface ModuleData {
  [key: string]: unknown
}

export interface Submission {
  id: string
  entityId: string
  entityName: string
  financialYear: string
  status: SubmissionStatus
  sectorCode: SectorCode
  modules: {
    finance?: ModuleData
    ownership?: ModuleData
    ownershipChain?: ModuleData
    managementControl?: ModuleData
    employmentEquity?: ModuleData
    yesEmployees?: ModuleData
    skillsDevelopment?: ModuleData
    procurement?: ModuleData
    imports?: ModuleData
    enterpriseDevelopment?: ModuleData
    socialDevelopment?: ModuleData
    definitions?: ModuleData
  }
  createdAt: string
  updatedAt: string
  submittedAt?: string
  submittedBy?: string
  reviewedAt?: string
  reviewedBy?: string
  rejectionReason?: string
  syncStatus: 'synced' | 'pending' | 'conflict'
}

export interface Comment {
  id: string
  submissionId: string
  fieldPath: string
  body: string
  authorId: string
  authorName: string
  createdAt: string
}

export interface AuditEntry {
  id: string
  submissionId: string
  action: string
  fromStatus?: SubmissionStatus
  toStatus?: SubmissionStatus
  actorId: string
  actorName: string
  notes?: string
  createdAt: string
}

export const SECTOR_CODES: SectorCode[] = [
  'Generic DTI',
  'Construction',
  'ICT',
  'Agricultural',
  'Financial Services',
]

export const ROLE_LABELS: Record<Role, string> = {
  data_capture: 'Data Capture Officer',
  analyst: 'Verification Analyst',
  manager: 'Programme Manager',
  admin: 'Administrator',
}

export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under Review',
  approved: 'Approved',
  rejected: 'Rejected',
  archived: 'Archived',
}

export const STATUS_COLORS: Record<SubmissionStatus, string> = {
  draft:        'bg-slate-100 text-slate-700',
  submitted:    'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  approved:     'bg-green-100 text-green-700',
  rejected:     'bg-red-100 text-red-700',
  archived:     'bg-slate-100 text-slate-500',
}
