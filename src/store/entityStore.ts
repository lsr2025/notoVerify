// @ts-nocheck
import { create } from 'zustand'
import { db } from '@/db'
import type { Entity, SectorCode } from '@/types'
import { generateId } from '@/lib/utils'

interface EntityState {
  entities: Entity[]
  loading: boolean
  fetchEntities: () => Promise<void>
  addEntity: (data: Omit<Entity, 'id' | 'createdAt' | 'createdBy'>, userId: string) => Promise<Entity>
  updateEntity: (id: string, data: Partial<Entity>) => Promise<void>
  deleteEntity: (id: string) => Promise<void>
}

export const useEntityStore = create<EntityState>((set, get) => ({
  entities: [],
  loading: false,

  fetchEntities: async () => {
    set({ loading: true })
    const entities = await db.entities.orderBy('createdAt').reverse().toArray()
    set({ entities, loading: false })
  },

  addEntity: async (data, userId) => {
    const entity: Entity = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      createdBy: userId,
    }
    await db.entities.add(entity)
    set(s => ({ entities: [entity, ...s.entities] }))
    return entity
  },

  updateEntity: async (id, data) => {
    await db.entities.update(id, data)
    set(s => ({
      entities: s.entities.map(e => e.id === id ? { ...e, ...data } : e),
    }))
  },

  deleteEntity: async (id) => {
    await db.entities.delete(id)
    set(s => ({ entities: s.entities.filter(e => e.id !== id) }))
  },
}))

// Seed demo data on first load
export async function seedDemoEntities(userId: string) {
  const count = await db.entities.count()
  if (count > 0) return

  const demos: Array<Omit<Entity, 'id' | 'createdAt' | 'createdBy'>> = [
    { name: 'Khumalo Construction (Pty) Ltd', registrationNumber: '2019/123456/07', sectorCode: 'Construction' as SectorCode, financialYearEnd: '2024/2025' },
    { name: 'Ndlovu Tech Solutions', registrationNumber: '2021/987654/07', sectorCode: 'ICT' as SectorCode, financialYearEnd: '2024/2025' },
    { name: 'Ubuntu Agricultural Co-op', registrationNumber: '2018/543210/07', sectorCode: 'Agricultural' as SectorCode, financialYearEnd: '2023/2024' },
    { name: 'Sizwe General Trading', registrationNumber: '2020/111222/07', sectorCode: 'Generic DTI' as SectorCode, financialYearEnd: '2024/2025' },
  ]

  for (const d of demos) {
    await db.entities.add({
      ...d, id: generateId(), createdAt: new Date().toISOString(), createdBy: userId,
    })
  }
}
