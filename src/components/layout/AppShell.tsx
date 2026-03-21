import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { OfflineBanner } from './OfflineBanner'

export function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <OfflineBanner />
    </div>
  )
}
