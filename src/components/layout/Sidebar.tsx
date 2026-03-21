import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Building2, FileText, ClipboardCheck,
  Users, Settings, LogOut, ShieldCheck, ChevronRight,
} from 'lucide-react'
import { cn, initials } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/types'
import type { Role } from '@/types'

interface NavItem {
  to: string
  icon: React.ElementType
  label: string
  roles: Role[]
}

const NAV: NavItem[] = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard',        roles: ['data_capture', 'analyst', 'manager', 'admin'] },
  { to: '/entities',    icon: Building2,       label: 'Entity Registry',  roles: ['data_capture', 'manager', 'admin'] },
  { to: '/submissions', icon: FileText,        label: 'Submissions',      roles: ['data_capture', 'manager', 'admin'] },
  { to: '/review',      icon: ClipboardCheck,  label: 'Review Queue',     roles: ['analyst', 'admin'] },
  { to: '/users',       icon: Users,           label: 'User Management',  roles: ['admin'] },
  { to: '/settings',    icon: Settings,        label: 'Settings',         roles: ['admin'] },
]

const ROLE_ACCENT: Record<Role, string> = {
  data_capture: 'bg-blue-500',
  analyst:      'bg-amber-500',
  manager:      'bg-purple-500',
  admin:        'bg-bee-green',
}

export function Sidebar() {
  const { user, logout } = useAuthStore()
  if (!user) return null

  return (
    <aside className="h-screen w-60 bg-navy-950 flex flex-col flex-shrink-0 border-r border-white/5">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="h-9 w-9 rounded-xl bg-bee-green flex items-center justify-center shadow-lg shadow-green-900/40">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm tracking-tight">NotoVerify</p>
          <p className="text-white/30 text-xs">B-BBEE Platform</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 border-t border-white/5 mb-2" />

      {/* Nav label */}
      <p className="px-5 text-xs font-semibold text-white/20 uppercase tracking-widest mb-1">Navigation</p>

      {/* Nav */}
      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
        {NAV.filter(n => n.roles.includes(user.role)).map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3">
                  <Icon className={cn('h-4 w-4 flex-shrink-0 transition-colors', isActive ? 'text-bee-green' : '')} />
                  {label}
                </div>
                {isActive && <ChevronRight className="h-3 w-3 text-white/30" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Role badge */}
      <div className="mx-4 mb-3">
        <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
          <div className={`h-2 w-2 rounded-full ${ROLE_ACCENT[user.role]} animate-pulse`} />
          <span className="text-xs text-white/40">{ROLE_LABELS[user.role]}</span>
        </div>
      </div>

      {/* User */}
      <div className="px-3 pb-4 border-t border-white/5 pt-3">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition cursor-pointer">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-medium truncate leading-none">{user.name}</p>
            <p className="text-white/30 text-xs truncate mt-0.5">{user.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-1 w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/30 hover:text-red-400 hover:bg-white/5 transition font-medium"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
