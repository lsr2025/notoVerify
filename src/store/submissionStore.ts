// @ts-nocheck
import { create } from 'zustand'
import { db } from '@/db'
import type { Submission, SubmissionStatus, Comment, AuditEntry, ModuleData } from '@/types'
import { generateId } from '@/lib/utils'

interface SubmissionState {
  submissions: Submission[]
  comments: Comment[]
  auditLog: AuditEntry[]
  loading: boolean

  fetchSubmissions: () => Promise<void>
  fetchComments: (submissionId: string) => Promise<void>
  fetchAuditLog: (submissionId: string) => Promise<void>

  createSubmission: (data: Pick<Submission, 'entityId' | 'entityName' | 'financialYear' | 'sectorCode'>, userId: string) => Promise<Submission>
  updateModule: (id: string, moduleName: keyof Submission['modules'], data: ModuleData) => Promise<void>
  submitForReview: (id: string, userId: string, userName: string) => Promise<void>
  startReview: (id: string, analystId: string, analystName: string) => Promise<void>
  approve: (id: string, analystId: string, analystName: string, notes?: string) => Promise<void>
  reject: (id: string, analystId: string, analystName: string, reason: string) => Promise<void>

  addComment: (data: Omit<Comment, 'id' | 'createdAt'>) => Promise<void>
}

export const useSubmissionStore = create<SubmissionState>((set, get) => ({
  submissions: [],
  comments: [],
  auditLog: [],
  loading: false,

  fetchSubmissions: async () => {
    set({ loading: true })
    const submissions = await db.submissions.orderBy('updatedAt').reverse().toArray()
    set({ submissions, loading: false })
  },

  fetchComments: async (submissionId) => {
    const comments = await db.comments.where('submissionId').equals(submissionId).sortBy('createdAt')
    set({ comments })
  },

  fetchAuditLog: async (submissionId) => {
    const auditLog = await db.auditLog.where('submissionId').equals(submissionId).sortBy('createdAt')
    set({ auditLog })
  },

  createSubmission: async (data, userId) => {
    const sub: Submission = {
      ...data,
      id: generateId(),
      status: 'draft',
      modules: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      submittedBy: userId,
      syncStatus: 'pending',
    }
    await db.submissions.add(sub)
    set(s => ({ submissions: [sub, ...s.submissions] }))
    return sub
  },

  updateModule: async (id, moduleName, data) => {
    const now = new Date().toISOString()
    const sub = await db.submissions.get(id)
    if (!sub) return
    const updated = {
      ...sub,
      modules: { ...sub.modules, [moduleName]: data },
      updatedAt: now,
      syncStatus: 'pending' as const,
    }
    await db.submissions.put(updated)
    set(s => ({
      submissions: s.submissions.map(s => s.id === id ? updated : s),
    }))
  },

  submitForReview: async (id, userId, userName) => {
    const now = new Date().toISOString()
    await db.submissions.update(id, { status: 'submitted', submittedAt: now, submittedBy: userId, updatedAt: now })
    await db.auditLog.add({
      id: generateId(), submissionId: id, action: 'Submitted for review',
      fromStatus: 'draft', toStatus: 'submitted', actorId: userId, actorName: userName, createdAt: now,
    })
    set(s => ({
      submissions: s.submissions.map(s =>
        s.id === id ? { ...s, status: 'submitted', submittedAt: now } : s
      ),
    }))
  },

  startReview: async (id, analystId, analystName) => {
    const now = new Date().toISOString()
    await db.submissions.update(id, { status: 'under_review', updatedAt: now })
    await db.auditLog.add({
      id: generateId(), submissionId: id, action: 'Review started',
      fromStatus: 'submitted', toStatus: 'under_review', actorId: analystId, actorName: analystName, createdAt: now,
    })
    set(s => ({
      submissions: s.submissions.map(s =>
        s.id === id ? { ...s, status: 'under_review' } : s
      ),
    }))
  },

  approve: async (id, analystId, analystName, notes) => {
    const now = new Date().toISOString()
    await db.submissions.update(id, { status: 'approved', reviewedAt: now, reviewedBy: analystId, updatedAt: now })
    await db.auditLog.add({
      id: generateId(), submissionId: id, action: 'Approved',
      fromStatus: 'under_review', toStatus: 'approved', actorId: analystId, actorName: analystName, notes, createdAt: now,
    })
    set(s => ({
      submissions: s.submissions.map(s =>
        s.id === id ? { ...s, status: 'approved', reviewedAt: now } : s
      ),
    }))
  },

  reject: async (id, analystId, analystName, reason) => {
    const now = new Date().toISOString()
    await db.submissions.update(id, { status: 'rejected', reviewedAt: now, reviewedBy: analystId, rejectionReason: reason, updatedAt: now })
    await db.auditLog.add({
      id: generateId(), submissionId: id, action: 'Rejected',
      fromStatus: 'under_review', toStatus: 'rejected', actorId: analystId, actorName: analystName, notes: reason, createdAt: now,
    })
    set(s => ({
      submissions: s.submissions.map(s =>
        s.id === id ? { ...s, status: 'rejected', rejectionReason: reason } : s
      ),
    }))
  },

  addComment: async (data) => {
    const comment: Comment = { ...data, id: generateId(), createdAt: new Date().toISOString() }
    await db.comments.add(comment)
    set(s => ({ comments: [...s.comments, comment] }))
  },
}))

// Seed demo submissions
export async function seedDemoSubmissions(entityIds: string[]) {
  const count = await db.submissions.count()
  if (count > 0 || entityIds.length === 0) return

  const statuses: SubmissionStatus[] = ['draft', 'submitted', 'under_review', 'approved', 'rejected']
  for (let i = 0; i < Math.min(entityIds.length, 5); i++) {
    await db.submissions.add({
      id: generateId(),
      entityId: entityIds[i % entityIds.length],
      entityName: `Demo Entity ${i + 1}`,
      financialYear: '2024/2025',
      status: statuses[i],
      sectorCode: 'Generic DTI',
      modules: {
        finance: { annualTurnover: '12500000', netAssets: '3200000', paidEmployees: '47' },
      },
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - i * 3600000).toISOString(),
      syncStatus: 'synced',
    })
  }
}
