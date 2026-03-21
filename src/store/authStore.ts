// @ts-nocheck
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Role } from '@/types'
import { generateId } from '@/lib/utils'

// Demo users — replace with Supabase Auth in production
const DEMO_USERS: Record<Role, User> = {
  data_capture: {
    id: generateId(),
    name: 'Thabo Nkosi',
    email: 'thabo@npcdev.co.za',
    role: 'data_capture',
  },
  analyst: {
    id: generateId(),
    name: 'Priya Reddy',
    email: 'priya@npcdev.co.za',
    role: 'analyst',
  },
  manager: {
    id: generateId(),
    name: 'Sipho Dlamini',
    email: 'sipho@npcdev.co.za',
    role: 'manager',
  },
  admin: {
    id: generateId(),
    name: 'Lerato Molefe',
    email: 'lerato@npcdev.co.za',
    role: 'admin',
  },
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string, role: Role) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (_email, _password, role) => {
        // Simulated auth — Supabase integration goes here
        await new Promise(r => setTimeout(r, 600))
        set({ user: DEMO_USERS[role], isAuthenticated: true })
      },

      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    { name: 'notoVerify-auth' }
  )
)
