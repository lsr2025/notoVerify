import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Building2, FileText, ClipboardCheck,
  Users, Settings, LogOut, ShieldCheck,
} from 'lucide-react'
import { cn, initials } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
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

export function Sidebar() {
  const { user, logout } = useAuthStore()
  if (!user) return null

  return (
    <aside className="h-screen w-60 bg-navy-900 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="h-9 w-9 rounded-lg bg-bee-green flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">NotoVerify</p>
          <p className="text-white/40 text-xs mt-0.5">B-BBEE Platform</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.filter(n => n.roles.includes(user.role)).map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn('sidebar-item', isActive
                ? 'bg-white/10 text-white'
                : 'text-white/60 hover:text-white hover:bg-white/5'
              )
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user.name}</p>
            <p className="text-white/40 text-xs truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="sidebar-item w-full text-white/50 hover:text-red-400 hover:bg-white/5 mt-1"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
