// @ts-nocheck
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, FileText, ChevronRight } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useSubmissionStore } from '@/store/submissionStore'
import { useAuthStore } from '@/store/authStore'
import { STATUS_COLORS, STATUS_LABELS, type SubmissionStatus } from '@/types'
import { formatDateTime } from '@/lib/utils'

const ALL_STATUSES: SubmissionStatus[] = ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'archived']

export default function SubmissionList() {
  const { user } = useAuthStore()
  const { submissions, loading, fetchSubmissions } = useSubmissionStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | ''>('')

  useEffect(() => { fetchSubmissions() }, [])

  const filtered = submissions.filter(s => {
    const q = search.toLowerCase()
    return (
      (!q || s.entityName.toLowerCase().includes(q) || s.financialYear.includes(q)) &&
      (!statusFilter || s.status === statusFilter)
    )
  })

  return (
    <div className="flex flex-col h-full">
      <Header title="Submissions" subtitle="B-BBEE data submissions by entity" />

      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by entity or year..."
              className="input-base pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as SubmissionStatus | '')}
            className="input-base w-auto min-w-[160px]"
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          {user?.role !== 'analyst' && (
            <Link to="/submissions/new">
              <Button><Plus className="h-4 w-4" /> New Submission</Button>
            </Link>
          )}
        </div>

        <Card padding={false}>
          {loading ? (
            <div className="py-16 text-center text-slate-400 text-sm">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <FileText className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No submissions found.</p>
              {user?.role !== 'analyst' && (
                <Link to="/submissions/new" className="mt-2 inline-block text-sm text-brand-600 hover:underline">
                  Create your first submission →
                </Link>
              )}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Entity</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Fin. Year</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sector</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Last Updated</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(sub => (
                  <tr key={sub.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{sub.entityName}</td>
                    <td className="px-5 py-3.5 text-slate-600">{sub.financialYear}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">{sub.sectorCode}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${STATUS_COLORS[sub.status]}`}>{STATUS_LABELS[sub.status]}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">{formatDateTime(sub.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <Link to={`/submissions/${sub.id}`}>
                        <Button variant="ghost" size="sm">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <p className="text-xs text-slate-400">{filtered.length} of {submissions.length} submissions</p>
      </div>
    </div>
  )
}
