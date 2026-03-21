import { Header } from '@/components/layout/Header'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ROLE_LABELS, type Role } from '@/types'
import { initials } from '@/lib/utils'

const DEMO_USERS = [
  { id: '1', name: 'Thabo Nkosi',   email: 'thabo@npcdev.co.za',  role: 'data_capture' as Role, status: 'active' },
  { id: '2', name: 'Priya Reddy',   email: 'priya@npcdev.co.za',  role: 'analyst'      as Role, status: 'active' },
  { id: '3', name: 'Sipho Dlamini', email: 'sipho@npcdev.co.za',  role: 'manager'      as Role, status: 'active' },
  { id: '4', name: 'Lerato Molefe', email: 'lerato@npcdev.co.za', role: 'admin'        as Role, status: 'active' },
  { id: '5', name: 'Zanele Khumalo',email: 'zanele@npcdev.co.za', role: 'data_capture' as Role, status: 'inactive' },
]

const roleColors: Record<Role, string> = {
  data_capture: 'info',
  analyst:      'warning',
  manager:      'success',
  admin:        'danger',
}

export default function AdminPanel() {
  return (
    <div className="flex flex-col h-full">
      <Header title="User Management" subtitle="Platform administrators and staff" />
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(['data_capture', 'analyst', 'manager', 'admin'] as Role[]).map(role => (
            <Card key={role} className="text-center py-4">
              <p className="text-2xl font-bold text-slate-900">
                {DEMO_USERS.filter(u => u.role === role).length}
              </p>
              <p className="text-xs text-slate-500 mt-1">{ROLE_LABELS[role]}</p>
            </Card>
          ))}
        </div>

        <Card padding={false}>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Platform Users</CardTitle>
            <Badge variant="info">{DEMO_USERS.length} total</Badge>
          </CardHeader>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEMO_USERS.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {initials(u.name)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={roleColors[u.role] as any}>{ROLE_LABELS[u.role]}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={u.status === 'active' ? 'success' : 'muted'}>
                      {u.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button className="text-xs text-brand-600 hover:underline">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          <CardTitle className="mb-3">System Configuration</CardTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
            {[
              ['Environment',       'Production (concept)'],
              ['Supabase',          'Not yet connected'],
              ['PWA Status',        'Enabled'],
              ['Offline Sync',      'Dexie.js (IndexedDB)'],
              ['Auth Provider',     'Demo mode (Supabase ready)'],
              ['Excel Export',      'ExcelJS (client-side)'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
