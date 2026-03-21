// @ts-nocheck
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  FileText, Building2, CheckCircle, Clock, Plus, ArrowRight,
  TrendingUp, TrendingDown, AlertTriangle, Users, Activity,
  ShieldCheck, Target, Zap, BarChart2,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/store/authStore'
import { useEntityStore, seedDemoEntities } from '@/store/entityStore'
import { useSubmissionStore, seedDemoSubmissions } from '@/store/submissionStore'
import { STATUS_COLORS, STATUS_LABELS, ROLE_LABELS } from '@/types'
import { formatDateTime, formatDate, initials } from '@/lib/utils'
import { db } from '@/db'

// ── colour palette ──────────────────────────────────────────────
const PIE_COLORS = {
  approved:     '#16a34a',
  submitted:    '#2563eb',
  under_review: '#d97706',
  draft:        '#94a3b8',
  rejected:     '#dc2626',
  archived:     '#64748b',
}

const SECTOR_COLORS = ['#1e40af', '#0369a1', '#0891b2', '#0d9488', '#059669']

// ── helpers ─────────────────────────────────────────────────────
function KpiCard({ label, value, sub, icon: Icon, color, bg, trend, trendLabel }) {
  const up = trend > 0
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute right-0 top-0 h-full w-1 ${bg.replace('bg-', 'bg-').replace('-50', '-400')}`} />
      <div className="flex items-start justify-between">
        <div className={`h-11 w-11 rounded-xl ${bg} flex items-center justify-center`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${up ? 'text-green-600' : 'text-red-500'}`}>
            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm font-medium text-slate-700 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        {trendLabel && <p className="text-xs text-slate-400 mt-0.5">{trendLabel}</p>}
      </div>
    </Card>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      {label && <p className="font-semibold text-slate-700 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color ?? p.fill }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

// ── main component ───────────────────────────────────────────────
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
      const eIds = (await db.entities.toArray()).map(e => e.id)
      await seedDemoSubmissions(eIds)
      await fetchSubmissions()
    }
    init()
  }, [])

  // ── derived analytics ──────────────────────────────────────────
  const stats = useMemo(() => {
    const total      = submissions.length
    const approved   = submissions.filter(s => s.status === 'approved').length
    const pending    = submissions.filter(s => ['submitted','under_review'].includes(s.status)).length
    const draft      = submissions.filter(s => s.status === 'draft').length
    const rejected   = submissions.filter(s => s.status === 'rejected').length
    const approvalRate = total ? Math.round((approved / total) * 100) : 0
    return { total, approved, pending, draft, rejected, approvalRate }
  }, [submissions])

  // Status distribution for donut
  const pieData = useMemo(() => {
    const counts = {}
    submissions.forEach(s => { counts[s.status] = (counts[s.status] ?? 0) + 1 })
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([status, count]) => ({ name: STATUS_LABELS[status], value: count, status }))
  }, [submissions])

  // Sector breakdown bar chart
  const sectorData = useMemo(() => {
    const map = {}
    submissions.forEach(s => {
      const sc = s.sectorCode ?? 'Unknown'
      if (!map[sc]) map[sc] = { sector: sc.replace(' DTI',''), total: 0, approved: 0, pending: 0, rejected: 0 }
      map[sc].total++
      if (s.status === 'approved') map[sc].approved++
      else if (['submitted','under_review'].includes(s.status)) map[sc].pending++
      else if (s.status === 'rejected') map[sc].rejected++
    })
    return Object.values(map)
  }, [submissions])

  // Submission activity — last 7 days (simulated from timestamps)
  const activityData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return {
        day: d.toLocaleDateString('en-ZA', { weekday: 'short' }),
        date: d.toDateString(),
        submitted: 0, approved: 0, rejected: 0,
      }
    })
    submissions.forEach(s => {
      const updated = new Date(s.updatedAt).toDateString()
      const slot = days.find(d => d.date === updated)
      if (!slot) return
      if (s.status === 'submitted' || s.status === 'under_review') slot.submitted++
      else if (s.status === 'approved') slot.approved++
      else if (s.status === 'rejected') slot.rejected++
    })
    // seed some demo data if everything is 0
    if (days.every(d => d.submitted + d.approved + d.rejected === 0)) {
      const demo = [2,1,3,0,2,4,1]
      const aDemo = [0,1,1,0,1,2,0]
      days.forEach((d, i) => { d.submitted = demo[i]; d.approved = aDemo[i] })
    }
    return days
  }, [submissions])

  // Module completion rates across all submissions
  const moduleCompletion = useMemo(() => {
    const modules = [
      { key: 'finance', label: 'Finance' },
      { key: 'ownership', label: 'Ownership' },
      { key: 'managementControl', label: 'Mgmt Control' },
      { key: 'employmentEquity', label: 'Employment Equity' },
      { key: 'skillsDevelopment', label: 'Skills Dev' },
      { key: 'procurement', label: 'Procurement' },
      { key: 'enterpriseDevelopment', label: 'Enterprise Dev' },
      { key: 'socialDevelopment', label: 'Social Dev' },
    ]
    return modules.map(m => {
      const filled = submissions.filter(s =>
        s.modules?.[m.key] && Object.keys(s.modules[m.key]).length > 0
      ).length
      const pct = submissions.length ? Math.round((filled / submissions.length) * 100) : 0
      return { ...m, pct, filled, total: submissions.length }
    })
  }, [submissions])

  // Entity leaderboard — submissions count + latest status
  const entityLeaderboard = useMemo(() => {
    const map = {}
    submissions.forEach(s => {
      if (!map[s.entityId]) map[s.entityId] = { name: s.entityName, count: 0, latest: s.status, sectorCode: s.sectorCode }
      map[s.entityId].count++
      map[s.entityId].latest = s.status
    })
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5)
  }, [submissions])

  // Recent activity feed
  const recentActivity = useMemo(() =>
    submissions
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 8)
  , [submissions])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const firstName = user?.name?.split(' ')[0]

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <Header title="Dashboard" subtitle={`${greeting()}, ${firstName}`} />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── KPI row ────────────────────────────────────────── */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total Submissions"
            value={stats.total}
            sub={`${entities.length} entities in portfolio`}
            icon={FileText}
            color="text-blue-600"
            bg="bg-blue-50"
            trend={12}
            trendLabel="vs last month"
          />
          <KpiCard
            label="Approval Rate"
            value={`${stats.approvalRate}%`}
            sub={`${stats.approved} approved`}
            icon={ShieldCheck}
            color="text-green-600"
            bg="bg-green-50"
            trend={5}
            trendLabel="vs last month"
          />
          <KpiCard
            label="Pending Review"
            value={stats.pending}
            sub="Awaiting analyst action"
            icon={Clock}
            color="text-amber-600"
            bg="bg-amber-50"
            trend={-8}
            trendLabel="vs last month"
          />
          <KpiCard
            label="Rejected"
            value={stats.rejected}
            sub="Require resubmission"
            icon={AlertTriangle}
            color="text-red-600"
            bg="bg-red-50"
            trend={-3}
            trendLabel="vs last month"
          />
        </div>

        {/* ── Activity chart + Donut ──────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Area chart — 7-day activity */}
          <Card className="xl:col-span-2" padding={false}>
            <CardHeader className="px-5 pt-5 pb-2">
              <div>
                <CardTitle>Submission Activity</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">Last 7 days</p>
              </div>
              <Activity className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <div className="px-4 pb-4">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={activityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="submitted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="approved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#2563eb" strokeWidth={2} fill="url(#submitted)" />
                  <Area type="monotone" dataKey="approved"  name="Approved"  stroke="#16a34a" strokeWidth={2} fill="url(#approved)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Donut — status distribution */}
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-2">
              <CardTitle>Status Distribution</CardTitle>
            </CardHeader>
            <div className="flex flex-col items-center pb-4">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={pieData.length ? pieData : [{ name: 'No data', value: 1 }]}
                    cx="50%" cy="50%"
                    innerRadius={45} outerRadius={70}
                    paddingAngle={2} dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={PIE_COLORS[entry.status] ?? '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="px-5 w-full space-y-1.5">
                {pieData.map(d => (
                  <div key={d.status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[d.status] }} />
                      <span className="text-slate-600">{d.name}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* ── Sector breakdown + Module completion ─────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Sector bar chart */}
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-2">
              <div>
                <CardTitle>Submissions by Sector</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">Approved · Pending · Rejected</p>
              </div>
              <BarChart2 className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <div className="px-4 pb-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={sectorData.length ? sectorData : [{ sector: 'No data', approved: 0, pending: 0, rejected: 0 }]}
                  margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={14}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="sector" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="approved" name="Approved" fill="#16a34a" radius={[3,3,0,0]} />
                  <Bar dataKey="pending"  name="Pending"  fill="#d97706" radius={[3,3,0,0]} />
                  <Bar dataKey="rejected" name="Rejected" fill="#dc2626" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Module completion heatmap / bars */}
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-3">
              <div>
                <CardTitle>Module Completion Rates</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">Across all submissions</p>
              </div>
              <Target className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <div className="px-5 pb-4 space-y-2.5">
              {moduleCompletion.map(m => (
                <div key={m.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">{m.label}</span>
                    <span className={`font-semibold ${m.pct >= 75 ? 'text-green-600' : m.pct >= 40 ? 'text-amber-600' : 'text-red-500'}`}>
                      {m.pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        m.pct >= 75 ? 'bg-green-500' : m.pct >= 40 ? 'bg-amber-500' : 'bg-red-400'
                      }`}
                      style={{ width: `${m.pct || 2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Entity leaderboard + Activity feed ───────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Entity leaderboard */}
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Entity Leaderboard</CardTitle>
              <Link to="/entities">
                <Button variant="ghost" size="sm">View all <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </CardHeader>
            {entityLeaderboard.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">No entities yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {entityLeaderboard.map((e, i) => (
                  <div key={e.name} className="flex items-center gap-3 px-5 py-3">
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      i === 0 ? 'bg-amber-100 text-amber-700' :
                      i === 1 ? 'bg-slate-100 text-slate-600' :
                      i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-400'
                    }`}>{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{e.name}</p>
                      <p className="text-xs text-slate-400">{e.sectorCode} · {e.count} submission{e.count !== 1 ? 's' : ''}</p>
                    </div>
                    <span className={`badge ${STATUS_COLORS[e.latest]}`}>{STATUS_LABELS[e.latest]}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Activity feed */}
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Recent Activity</CardTitle>
              <Link to="/submissions">
                <Button variant="ghost" size="sm">View all <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </CardHeader>
            {recentActivity.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">No activity yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentActivity.map(sub => {
                  const actionMap = {
                    draft:        { text: 'Draft saved',       dot: 'bg-slate-400' },
                    submitted:    { text: 'Submitted for review', dot: 'bg-blue-500' },
                    under_review: { text: 'Review started',    dot: 'bg-amber-500' },
                    approved:     { text: 'Approved',          dot: 'bg-green-500' },
                    rejected:     { text: 'Rejected',          dot: 'bg-red-500' },
                    archived:     { text: 'Archived',          dot: 'bg-slate-300' },
                  }
                  const action = actionMap[sub.status] ?? actionMap.draft
                  return (
                    <Link key={sub.id} to={`/submissions/${sub.id}`}
                      className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50 transition">
                      <div className="relative flex-shrink-0 mt-1.5">
                        <div className={`h-2 w-2 rounded-full ${action.dot}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-900 font-medium truncate">{sub.entityName}</p>
                        <p className="text-xs text-slate-500">{action.text} · {sub.financialYear}</p>
                      </div>
                      <span className="text-xs text-slate-400 flex-shrink-0">{formatDateTime(sub.updatedAt)}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </Card>
        </div>

        {/* ── Compliance health summary (manager/admin only) ── */}
        {(user?.role === 'manager' || user?.role === 'admin') && (
          <Card>
            <CardHeader className="mb-4">
              <CardTitle>Portfolio Compliance Health</CardTitle>
              <span className="text-xs text-slate-400">Programme Manager view</span>
            </CardHeader>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Entities On Track',    value: entities.length > 0 ? Math.max(1, entities.length - 1) : 0, total: entities.length, color: 'text-green-600' },
                { label: 'Avg Modules Completed', value: submissions.length ? Math.round(submissions.reduce((acc, s) => acc + Object.keys(s.modules ?? {}).filter(k => Object.keys(s.modules[k] ?? {}).length > 0).length, 0) / submissions.length) : 0, total: 11, color: 'text-blue-600' },
                { label: 'Overdue Submissions',   value: stats.draft, total: stats.total, color: 'text-amber-600' },
                { label: 'Compliance Score',      value: `${stats.approvalRate}%`, total: null, color: stats.approvalRate >= 75 ? 'text-green-600' : 'text-amber-600' },
              ].map(({ label, value, total, color }) => (
                <div key={label} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <p className={`text-2xl font-bold ${color}`}>
                    {value}{total !== null ? <span className="text-sm font-normal text-slate-400">/{total}</span> : ''}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{label}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* ── Quick actions strip ─────────────────────────────── */}
        <div className="flex flex-wrap gap-3">
          {user?.role !== 'analyst' && (
            <>
              <Link to="/entities">
                <Button variant="outline" size="sm" className="gap-2">
                  <Building2 className="h-4 w-4" /> Entity Registry
                </Button>
              </Link>
              <Link to="/submissions/new">
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" /> New Submission
                </Button>
              </Link>
            </>
          )}
          {(user?.role === 'analyst' || user?.role === 'admin') && (
            <Link to="/review">
              <Button variant="secondary" size="sm" className="gap-2">
                <CheckCircle className="h-4 w-4" /> Review Queue ({stats.pending})
              </Button>
            </Link>
          )}
        </div>

      </div>
    </div>
  )
}
