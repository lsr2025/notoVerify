// @ts-nocheck
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Building2, CheckCircle, Clock, AlertCircle, TrendingUp, Plus, ArrowRight } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useAuthStore } from '@/store/authStore'
import { useEntityStore, seedDemoEntities } from '@/store/entityStore'
import { useSubmissionStore, seedDemoSubmissions } from '@/store/submissionStore'
import { STATUS_COLORS, STATUS_LABELS } from '@/types'
import { formatDateTime } from '@/lib/utils'

export default function Dashboard() {
  const { user } = useAuthStore()
  const { entities, fetchEntities } = useEntityStore()
  const { submissions, fetchSubmissions } = useSubmissionStore()

  useEffect(() => {
    const init = async () => {
      await fetchEntities()
      if (user) await seedDemoEntities(user.id)
      await fetchEntities()
      await fetchSubmissions()
      const eIds = (await import('@/db').then(m => m.db.entities.toArray())).map(e => e.id)
      await seedDemoSubmissions(eIds)
      await fetchSubmissions()
    }
    init()
  }, [])

  const stats = {
    total:      submissions.length,
    approved:   submissions.filter(s => s.status === 'approved').length,
    pending:    submissions.filter(s => ['submitted', 'under_review'].includes(s.status)).length,
    draft:      submissions.filter(s => s.status === 'draft').length,
  }

  const recent = submissions.slice(0, 5)

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Dashboard"
        subtitle={`${greeting()}, ${user?.name?.split(' ')[0]} 👋`}
      />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Submissions', value: stats.total,    icon: FileText,     color: 'text-blue-600',  bg: 'bg-blue-50' },
            { label: 'Approved',          value: stats.approved, icon: CheckCircle,  color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Pending Review',    value: stats.pending,  icon: Clock,        color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Entities',          value: entities.length, icon: Building2,   color: 'text-purple-600',bg: 'bg-purple-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`h-6 w-6 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent submissions */}
          <div className="lg:col-span-2">
            <Card padding={false}>
              <CardHeader className="px-5 pt-5 pb-3">
                <CardTitle>Recent Submissions</CardTitle>
                <Link to="/submissions">
                  <Button variant="ghost" size="sm">View all <ArrowRight className="h-3 w-3" /></Button>
                </Link>
              </CardHeader>
              <div className="divide-y divide-slate-100">
                {recent.length === 0 ? (
                  <div className="px-5 py-10 text-center text-slate-400 text-sm">
                    No submissions yet.{' '}
                    <Link to="/submissions/new" className="text-brand-600 hover:underline">Create one</Link>
                  </div>
                ) : recent.map(sub => (
                  <Link
                    key={sub.id}
                    to={`/submissions/${sub.id}`}
                    className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{sub.entityName}</p>
                      <p className="text-xs text-slate-500">{sub.financialYear} · {sub.sectorCode}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                      <span className={`badge ${STATUS_COLORS[sub.status]}`}>
                        {STATUS_LABELS[sub.status]}
                      </span>
                      <span className="text-xs text-slate-400">{formatDateTime(sub.updatedAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick actions */}
          <div className="space-y-4">
            <Card>
              <CardTitle className="mb-4">Quick Actions</CardTitle>
              <div className="space-y-2">
                {user?.role !== 'analyst' && (
                  <>
                    <Link to="/entities/new">
                      <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                        <Plus className="h-4 w-4" /> New Entity
                      </Button>
                    </Link>
                    <Link to="/submissions/new">
                      <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                        <FileText className="h-4 w-4" /> New Submission
                      </Button>
                    </Link>
                  </>
                )}
                {(user?.role === 'analyst' || user?.role === 'admin') && (
                  <Link to="/review">
                    <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                      <CheckCircle className="h-4 w-4" /> Review Queue ({stats.pending})
                    </Button>
                  </Link>
                )}
              </div>
            </Card>

            {/* Compliance overview */}
            <Card>
              <CardTitle className="mb-3">Status Breakdown</CardTitle>
              <div className="space-y-2">
                {([
                  ['approved',     'Approved',     'bg-green-500'],
                  ['submitted',    'Submitted',    'bg-blue-500'],
                  ['under_review', 'Under Review', 'bg-amber-500'],
                  ['draft',        'Draft',        'bg-slate-300'],
                  ['rejected',     'Rejected',     'bg-red-500'],
                ] as const).map(([status, label, color]) => {
                  const count = submissions.filter(s => s.status === status).length
                  const pct   = stats.total ? Math.round((count / stats.total) * 100) : 0
                  return (
                    <div key={status}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">{label}</span>
                        <span className="text-slate-400">{count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
