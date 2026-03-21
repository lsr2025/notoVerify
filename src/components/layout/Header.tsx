import { Bell, Search } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/types'

interface HeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

const ROLE_COLORS: Record<string, string> = {
  data_capture: 'bg-blue-100 text-blue-700',
  analyst:      'bg-amber-100 text-amber-700',
  manager:      'bg-purple-100 text-purple-700',
  admin:        'bg-green-100 text-green-700',
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user } = useAuthStore()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 gap-4">
      <div className="min-w-0">
        <h1 className="text-base font-semibold text-slate-900 leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        {actions}

        {user && (
          <span className={`hidden sm:inline-flex badge text-xs ${ROLE_COLORS[user.role] ?? 'bg-slate-100 text-slate-600'}`}>
            {ROLE_LABELS[user.role as keyof typeof ROLE_LABELS]}
          </span>
        )}

        <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-red-500 rounded-full" />
        </button>
      </div>
    </header>
  )
}
