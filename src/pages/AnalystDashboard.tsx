// @ts-nocheck
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ClipboardCheck, CheckCircle, XCircle, Eye, MessageSquare,
  ChevronRight, AlertCircle, Clock,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useSubmissionStore } from '@/store/submissionStore'
import { useAuthStore } from '@/store/authStore'
import { STATUS_COLORS, STATUS_LABELS, type Submission } from '@/types'
import { formatDateTime } from '@/lib/utils'

export default function AnalystDashboard() {
  const { user } = useAuthStore()
  const { submissions, fetchSubmissions, startReview, approve, reject, fetchAuditLog, auditLog } = useSubmissionStore()
  const navigate = useNavigate()

  const [selected, setSelected] = useState<Submission | null>(null)
  const [approveModal, setApproveModal] = useState(false)
  const [rejectModal, setRejectModal]   = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [approveNotes, setApproveNotes] = useState('')
  const [processing, setProcessing]     = useState(false)

  useEffect(() => { fetchSubmissions() }, [])

  useEffect(() => {
    if (selected) fetchAuditLog(selected.id)
  }, [selected])

  const queue    = submissions.filter(s => s.status === 'submitted')
  const inReview = submissions.filter(s => s.status === 'under_review')
  const done     = submissions.filter(s => ['approved', 'rejected'].includes(s.status))

  const handleStartReview = async (sub: Submission) => {
    if (!user) return
    await startReview(sub.id, user.id, user.name)
    setSelected({ ...sub, status: 'under_review' })
  }

  const handleApprove = async () => {
    if (!selected || !user) return
    setProcessing(true)
    await approve(selected.id, user.id, user.name, approveNotes)
    setApproveModal(false)
    setSelected(null)
    setApproveNotes('')
    setProcessing(false)
    fetchSubmissions()
  }

  const handleReject = async () => {
    if (!selected || !user || !rejectReason.trim()) return
    setProcessing(true)
    await reject(selected.id, user.id, user.name, rejectReason)
    setRejectModal(false)
    setSelected(null)
    setRejectReason('')
    setProcessing(false)
    fetchSubmissions()
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Review Queue" subtitle="Verification Analyst workspace" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Awaiting Review', count: queue.length,    color: 'text-blue-600',  bg: 'bg-blue-50',  icon: Clock },
            { label: 'In Review',       count: inReview.length, color: 'text-amber-600', bg: 'bg-amber-50', icon: ClipboardCheck },
            { label: 'Completed',       count: done.length,     color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle },
          ].map(({ label, count, color, bg, icon: Icon }) => (
            <Card key={label} className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{count}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Queue list */}
          <div className="lg:col-span-3">
            <Card padding={false}>
              <CardHeader className="px-5 pt-5 pb-3">
                <CardTitle>Submissions Queue</CardTitle>
              </CardHeader>
              {[...queue, ...inReview].length === 0 ? (
                <div className="py-14 text-center">
                  <ClipboardCheck className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">Queue is empty — all submissions reviewed.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {[...queue, ...inReview].map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => setSelected(sub)}
                      className={`w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition text-left ${selected?.id === sub.id ? 'bg-brand-50 border-l-2 border-brand-600' : ''}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{sub.entityName}</p>
                        <p className="text-xs text-slate-500">{sub.financialYear} · {sub.sectorCode}</p>
                        {sub.submittedAt && (
                          <p className="text-xs text-slate-400 mt-0.5">Submitted {formatDateTime(sub.submittedAt)}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                        <span className={`badge ${STATUS_COLORS[sub.status]}`}>{STATUS_LABELS[sub.status]}</span>
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Review panel */}
          <div className="lg:col-span-2">
            {selected ? (
              <div className="space-y-4">
                <Card>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">{selected.entityName}</h3>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Status</span>
                      <span className={`badge ${STATUS_COLORS[selected.status]}`}>{STATUS_LABELS[selected.status]}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Financial Year</span>
                      <span>{selected.financialYear}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sector</span>
                      <span>{selected.sectorCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Modules</span>
                      <span>{Object.keys(selected.modules).filter(k => Object.keys((selected.modules as any)[k] || {}).length > 0).length} completed</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-4">
                    <Link to={`/submissions/${selected.id}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="h-4 w-4" /> View Full Submission
                      </Button>
                    </Link>
                    {selected.status === 'submitted' && (
                      <Button variant="secondary" size="sm" className="w-full" onClick={() => handleStartReview(selected)}>
                        <ClipboardCheck className="h-4 w-4" /> Start Review
                      </Button>
                    )}
                    {selected.status === 'under_review' && (
                      <>
                        <Button size="sm" className="w-full bg-green-600 hover:bg-green-700" onClick={() => setApproveModal(true)}>
                          <CheckCircle className="h-4 w-4" /> Approve
                        </Button>
                        <Button variant="danger" size="sm" className="w-full" onClick={() => setRejectModal(true)}>
                          <XCircle className="h-4 w-4" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </Card>

                {/* Audit trail */}
                <Card>
                  <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-slate-400" /> Audit Trail
                  </h4>
                  {auditLog.length === 0 ? (
                    <p className="text-xs text-slate-400">No audit entries yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {auditLog.map(entry => (
                        <div key={entry.id} className="flex gap-2">
                          <div className="h-6 w-6 rounded-full bg-brand-100 flex items-center justify-center text-xs text-brand-700 flex-shrink-0 font-bold mt-0.5">
                            {entry.actorName[0]}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-700">{entry.action}</p>
                            <p className="text-xs text-slate-400">{entry.actorName} · {formatDateTime(entry.createdAt)}</p>
                            {entry.notes && <p className="text-xs text-slate-500 mt-1 italic">"{entry.notes}"</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                {selected.rejectionReason && (
                  <Card className="border-red-200 bg-red-50">
                    <div className="flex gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-700">Rejection Reason</p>
                        <p className="text-sm text-red-600 mt-1">{selected.rejectionReason}</p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="flex flex-col items-center justify-center py-16 text-center">
                <ClipboardCheck className="h-10 w-10 text-slate-200 mb-3" />
                <p className="text-sm text-slate-400">Select a submission from the queue to review.</p>
              </Card>
            )}
          </div>
        </div>

        {/* Recently completed */}
        {done.length > 0 && (
          <Card padding={false}>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Recently Completed</CardTitle>
            </CardHeader>
            <div className="divide-y divide-slate-100">
              {done.slice(0, 5).map(sub => (
                <div key={sub.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{sub.entityName}</p>
                    <p className="text-xs text-slate-500">{sub.financialYear}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${STATUS_COLORS[sub.status]}`}>{STATUS_LABELS[sub.status]}</span>
                    {sub.reviewedAt && <span className="text-xs text-slate-400">{formatDateTime(sub.reviewedAt)}</span>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Approve modal */}
      <Modal
        open={approveModal}
        onClose={() => setApproveModal(false)}
        title="Approve Submission"
        footer={
          <>
            <Button variant="outline" onClick={() => setApproveModal(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleApprove} loading={processing}>
              <CheckCircle className="h-4 w-4" /> Confirm Approval
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 bg-green-50 rounded-lg p-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">
              Approving <strong>{selected?.entityName}</strong> for {selected?.financialYear}. This action is recorded in the immutable audit trail.
            </p>
          </div>
          <Textarea
            label="Analyst Notes (optional)"
            value={approveNotes}
            onChange={e => setApproveNotes(e.target.value)}
            placeholder="Add any review notes or observations..."
          />
        </div>
      </Modal>

      {/* Reject modal */}
      <Modal
        open={rejectModal}
        onClose={() => setRejectModal(false)}
        title="Reject Submission"
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleReject} loading={processing} disabled={!rejectReason.trim()}>
              <XCircle className="h-4 w-4" /> Confirm Rejection
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 bg-red-50 rounded-lg p-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">
              The submission will be returned to the Data Capture Officer. A mandatory rejection reason is required.
            </p>
          </div>
          <Textarea
            label="Rejection Reason *"
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="Describe the specific issues that must be corrected..."
          />
        </div>
      </Modal>
    </div>
  )
}
