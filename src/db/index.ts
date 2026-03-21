import Dexie, { type Table } from 'dexie'
import type { Entity, Submission, Comment, AuditEntry } from '@/types'

class NotoVerifyDB extends Dexie {
  entities!: Table<Entity>
  submissions!: Table<Submission>
  comments!: Table<Comment>
  auditLog!: Table<AuditEntry>

  constructor() {
    super('NotoVerifyDB')
    this.version(1).stores({
      entities:    '&id, name, registrationNumber, sectorCode, createdAt',
      submissions: '&id, entityId, status, financialYear, syncStatus, updatedAt',
      comments:    '&id, submissionId, createdAt',
      auditLog:    '&id, submissionId, createdAt',
    })
  }
}

export const db = new NotoVerifyDB()
