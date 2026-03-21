import { Bell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/types'
import { Badge } from '@/components/ui/Badge'

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const { user } = useAuthStore()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      <div>
        <h1 className="text-base font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <Badge variant="info">{ROLE_LABELS[user.role as keyof typeof ROLE_LABELS]}</Badge>
        )}
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full" />
        </button>
      </div>
    </header>
  )
}
