// @ts-nocheck
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Save, Send, Download, ChevronLeft,
  CheckCircle, AlertCircle, Info,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useSubmissionStore } from '@/store/submissionStore'
import { useAuthStore } from '@/store/authStore'
import { STATUS_COLORS, STATUS_LABELS, type Submission } from '@/types'
import { db } from '@/db'

const MODULES = [
  { key: 'finance',               label: 'Finance',                  badge: '1' },
  { key: 'ownership',             label: 'Ownership',                badge: '2' },
  { key: 'ownershipChain',        label: 'Ownership Chain',          badge: '3' },
  { key: 'managementControl',     label: 'Management Control',       badge: '4' },
  { key: 'employmentEquity',      label: 'Employment Equity',        badge: '5' },
  { key: 'yesEmployees',          label: 'Y.E.S Employees',          badge: '6' },
  { key: 'skillsDevelopment',     label: 'Skills Development',       badge: '7' },
  { key: 'procurement',           label: 'Procurement',              badge: '8' },
  { key: 'imports',               label: 'Imports',                  badge: '9' },
  { key: 'enterpriseDevelopment', label: 'Enterprise Development',   badge: '10' },
  { key: 'socialDevelopment',     label: 'Social Development',       badge: '11' },
  { key: 'definitions',           label: 'Definitions',              badge: 'Ref' },
] as const

type ModuleKey = typeof MODULES[number]['key']

export default function SubmissionForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { submissions, fetchSubmissions, updateModule, submitForReview } = useSubmissionStore()

  const [submission, setSubmission] = useState<Submission | null>(null)
  const [activeTab, setActiveTab] = useState<ModuleKey>('finance')
  const [saving, setSaving] = useState(false)
  const [submitModal, setSubmitModal] = useState(false)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    fetchSubmissions().then(async () => {
      if (id) {
        const sub = await db.submissions.get(id)
        if (sub) {
          setSubmission(sub)
          setFormData((sub.modules[activeTab] as Record<string, string>) || {})
        }
      }
    })
  }, [id])

  useEffect(() => {
    if (submission) {
      setFormData((submission.modules[activeTab] as Record<string, string>) || {})
      setDirty(false)
    }
  }, [activeTab, submission])

  const handleFieldChange = (field: string, value: string) => {
    setFormData(f => ({ ...f, [field]: value }))
    setDirty(true)
  }

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    await updateModule(id, activeTab as keyof Submission['modules'], formData)
    const updated = await db.submissions.get(id)
    if (updated) setSubmission(updated)
    setDirty(false)
    setSaving(false)
  }

  const handleSubmit = async () => {
    if (!id || !user) return
    await handleSave()
    await submitForReview(id, user.id, user.name)
    const updated = await db.submissions.get(id)
    if (updated) setSubmission(updated)
    setSubmitModal(false)
  }

  const completedModules = submission
    ? MODULES.filter(m => submission.modules[m.key] && Object.keys(submission.modules[m.key]!).length > 0).length
    : 0

  const canEdit = submission?.status === 'draft'

  if (!submission) return (
    <div className="flex items-center justify-center h-full text-slate-400">Loading submission…</div>
  )

  return (
    <div className="flex flex-col h-full">
      <Header
        title={submission.entityName}
        subtitle={`${submission.financialYear} · ${submission.sectorCode}`}
      />

      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/submissions')}>
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
          <span className={`badge ${STATUS_COLORS[submission.status]}`}>
            {STATUS_LABELS[submission.status]}
          </span>
          {submission.syncStatus === 'pending' && (
            <span className="badge bg-amber-100 text-amber-600">Sync pending</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{completedModules}/{MODULES.length} modules completed</span>
          {canEdit && (
            <>
              <Button variant="outline" size="sm" onClick={handleSave} loading={saving} disabled={!dirty}>
                <Save className="h-4 w-4" /> Save
              </Button>
              <Button size="sm" onClick={() => setSubmitModal(true)}>
                <Send className="h-4 w-4" /> Submit for Review
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Module tabs sidebar */}
        <nav className="w-52 bg-white border-r border-slate-200 py-3 overflow-y-auto flex-shrink-0">
          {MODULES.map(({ key, label, badge }) => {
            const done = submission.modules[key] && Object.keys(submission.modules[key]!).length > 0
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition text-left ${
                  activeTab === key
                    ? 'bg-brand-50 text-brand-700 border-r-2 border-brand-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={`h-5 w-5 rounded text-xs flex items-center justify-center flex-shrink-0 font-bold ${
                  done ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                }`}>{done ? '✓' : badge}</span>
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </nav>

        {/* Module content */}
        <div className="flex-1 overflow-y-auto p-6">
          <ModuleForm
            moduleKey={activeTab}
            data={formData}
            onChange={handleFieldChange}
            readOnly={!canEdit}
          />
        </div>
      </div>

      {/* Submit modal */}
      <Modal
        open={submitModal}
        onClose={() => setSubmitModal(false)}
        title="Submit for Review"
        footer={
          <>
            <Button variant="outline" onClick={() => setSubmitModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Confirm Submission</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 bg-blue-50 rounded-lg p-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700">
              Once submitted, you will not be able to edit this submission. It will be assigned to a Verification Analyst for review.
            </p>
          </div>
          <p className="text-sm text-slate-600">
            <strong>{completedModules}</strong> of <strong>{MODULES.length}</strong> modules completed.
            {completedModules < MODULES.length && (
              <span className="text-amber-600"> Incomplete modules will be submitted as-is.</span>
            )}
          </p>
        </div>
      </Modal>
    </div>
  )
}

// ─── Module form renderer ──────────────────────────────────────────────────

interface ModuleFormProps {
  moduleKey: ModuleKey
  data: Record<string, string>
  onChange: (field: string, value: string) => void
  readOnly: boolean
}

function ModuleForm({ moduleKey, data, onChange, readOnly }: ModuleFormProps) {
  const f = (field: string) => data[field] || ''
  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    onChange(field, e.target.value)

  const field = (label: string, name: string, type = 'text', hint?: string) => (
    <div key={name}>
      <label className="label">{label}</label>
      <input
        type={type}
        value={f(name)}
        onChange={set(name)}
        disabled={readOnly}
        placeholder={type === 'number' ? '0' : ''}
        className="input-base"
      />
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  )

  const zar = (label: string, name: string, hint?: string) => field(label + ' (ZAR)', name, 'number', hint)
  const pct = (label: string, name: string) => (
    <div key={name}>
      <label className="label">{label} (%)</label>
      <input
        type="number" min="0" max="100" step="0.01"
        value={f(name)}
        onChange={set(name)}
        disabled={readOnly}
        placeholder="0.00"
        className="input-base"
      />
    </div>
  )

  switch (moduleKey) {
    case 'finance':
      return (
        <ModuleShell title="Module 1 — Finance" desc="Annual financial summary for the measured entity.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zar('Annual Turnover', 'annualTurnover', 'Total annual revenue excluding VAT')}
            {zar('Net Asset Value', 'netAssets')}
            {zar('Net Profit After Tax', 'netProfitAfterTax')}
            {zar('Total Payroll', 'totalPayroll', 'Total annual staff cost')}
            {field('Number of Paid Employees', 'paidEmployees', 'number')}
            {field('Registered Employees', 'registeredEmployees', 'number')}
            {field('Financial Year End', 'financialYearEnd')}
            {field('Auditor / Accountant Firm', 'auditorFirm')}
          </div>
        </ModuleShell>
      )

    case 'ownership':
      return (
        <ModuleShell title="Module 2 — Ownership" desc="Black ownership structure. All percentages must total 100%.">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-700 flex gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            Ownership percentages (Black, White, Foreign, Other) must sum to 100%.
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pct('Black Ownership', 'blackOwnership')}
            {pct('Black Women Ownership', 'blackWomenOwnership')}
            {pct('White Ownership', 'whiteOwnership')}
            {pct('Foreign/Indian/Coloured Ownership', 'foreignOwnership')}
            {pct('Other Ownership', 'otherOwnership')}
            {pct('Voting Rights — Black', 'votingRightsBlack')}
            {pct('Economic Interest — Black', 'economicInterestBlack')}
            {field('Number of Black Shareholders', 'blackShareholders', 'number')}
            {field('Number of Black Women Shareholders', 'blackWomenShareholders', 'number')}
          </div>
          <OwnershipValidator data={data} />
        </ModuleShell>
      )

    case 'ownershipChain':
      return (
        <ModuleShell title="Module 3 — Ownership Chain" desc="Tiered flow-through ownership structure for holding entities.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field('Parent Entity Name', 'parentEntityName')}
            {field('Parent Registration No', 'parentRegNo')}
            {pct('Shareholding in Measured Entity', 'shareholdingInMeasured')}
            {pct('Black Ownership in Parent', 'blackOwnershipInParent')}
            {pct('Flow-Through Black Ownership', 'flowThroughBlack')}
            {pct('Flow-Through Black Women', 'flowThroughBlackWomen')}
            {field('Level 2 Parent Name', 'level2ParentName')}
            {pct('Level 2 Shareholding', 'level2Shareholding')}
            {pct('Level 2 Black Ownership', 'level2BlackOwnership')}
          </div>
        </ModuleShell>
      )

    case 'managementControl':
      return (
        <ModuleShell title="Module 4 — Management Control" desc="Board and senior management composition.">
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Board of Directors</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {field('Total Board Members', 'totalBoard', 'number')}
                {field('Black Board Members', 'blackBoard', 'number')}
                {field('Black Women Board Members', 'blackWomenBoard', 'number')}
                {pct('Black Board Representation', 'blackBoardPct')}
                {pct('Black Women Board Representation', 'blackWomenBoardPct')}
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Senior Executive Management (C-Suite)</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {field('Total Executives', 'totalExec', 'number')}
                {field('Black Executives', 'blackExec', 'number')}
                {field('Black Women Executives', 'blackWomenExec', 'number')}
                {pct('Black Executive Representation', 'blackExecPct')}
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Other Management</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {field('Senior Management — Total', 'seniorMgmtTotal', 'number')}
                {field('Senior Management — Black', 'seniorMgmtBlack', 'number')}
                {field('Middle Management — Total', 'middleMgmtTotal', 'number')}
                {field('Middle Management — Black', 'middleMgmtBlack', 'number')}
              </div>
            </div>
          </div>
        </ModuleShell>
      )

    case 'employmentEquity':
      return (
        <ModuleShell title="Module 5 — Employment Equity" desc="Workforce composition by race and gender (EEA2 data).">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-slate-200 rounded-lg">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 text-xs text-slate-500 font-semibold">Level</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Black Male</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Black Female</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Coloured M</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Coloured F</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Indian M</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Indian F</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">White M</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">White F</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Foreign</th>
                  <th className="p-3 text-xs text-slate-500 font-semibold text-center">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  'Top Management', 'Senior Management', 'Middle Management',
                  'Junior Management', 'Semi-Skilled', 'Unskilled',
                ].map(level => {
                  const prefix = level.toLowerCase().replace(/\s+/g, '_')
                  return (
                    <tr key={level}>
                      <td className="p-3 font-medium text-slate-700">{level}</td>
                      {['bm','bf','cm','cf','im','if','wm','wf','fg'].map(cat => (
                        <td key={cat} className="p-2">
                          <input
                            type="number" min="0"
                            value={f(`${prefix}_${cat}`)}
                            onChange={e => onChange(`${prefix}_${cat}`, e.target.value)}
                            disabled={readOnly}
                            className="input-base text-center px-2 py-1 text-xs"
                          />
                        </td>
                      ))}
                      <td className="p-3 text-center text-xs font-semibold text-slate-600">
                        {(['bm','bf','cm','cf','im','if','wm','wf','fg']
                          .map(c => parseInt(f(`${prefix}_${c}`) || '0'))
                          .reduce((a, b) => a + b, 0)) || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </ModuleShell>
      )

    case 'yesEmployees':
      return (
        <ModuleShell title="Module 6 — Y.E.S Employees" desc="Youth Employment Service programme participants.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field('Y.E.S Participants (Current Year)', 'yesParticipants', 'number')}
            {field('Black Y.E.S Participants', 'yesBlack', 'number')}
            {field('Black Women Y.E.S Participants', 'yesBlackWomen', 'number')}
            {field('Y.E.S Absorption Rate (%)', 'yesAbsorptionRate', 'number', 'Participants absorbed into permanent employment')}
            {zar('Total Y.E.S Stipends Paid', 'yesStipendsTotal')}
            {field('Y.E.S Programme Start Date', 'yesStartDate', 'date')}
            {field('Y.E.S Programme End Date', 'yesEndDate', 'date')}
          </div>
        </ModuleShell>
      )

    case 'skillsDevelopment':
      return (
        <ModuleShell title="Module 7 — Skills Development" desc="Training expenditure and learnership data by category.">
          <div className="space-y-5">
            {[
              { cat: 'A', label: 'Learnerships — Employed Persons' },
              { cat: 'B', label: 'Learnerships — Unemployed Persons' },
              { cat: 'C', label: 'Apprenticeships' },
              { cat: 'D', label: 'Internships' },
              { cat: 'E', label: 'Bursaries' },
              { cat: 'F', label: 'Informal Training' },
              { cat: 'G', label: 'Other Recognised Training' },
            ].map(({ cat, label }) => {
              const p = `cat${cat}`
              return (
                <div key={cat} className="border border-slate-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Category {cat}: {label}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="label text-xs">Beneficiaries (Black)</label>
                      <input type="number" value={f(`${p}_black`)} onChange={e => onChange(`${p}_black`, e.target.value)} disabled={readOnly} className="input-base text-sm" />
                    </div>
                    <div>
                      <label className="label text-xs">Beneficiaries (Black Women)</label>
                      <input type="number" value={f(`${p}_blackWomen`)} onChange={e => onChange(`${p}_blackWomen`, e.target.value)} disabled={readOnly} className="input-base text-sm" />
                    </div>
                    <div>
                      <label className="label text-xs">Spend (ZAR)</label>
                      <input type="number" value={f(`${p}_spend`)} onChange={e => onChange(`${p}_spend`, e.target.value)} disabled={readOnly} className="input-base text-sm" />
                    </div>
                    <div>
                      <label className="label text-xs">SETA / Accredited?</label>
                      <select value={f(`${p}_accredited`)} onChange={e => onChange(`${p}_accredited`, e.target.value)} disabled={readOnly} className="input-base text-sm">
                        <option value="">Select</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                  </div>
                </div>
              )
            })}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {zar('Total Skills Development Spend', 'totalSkillsSpend')}
              {zar('Skills Development Levy Paid', 'sdlPaid', 'As per EMP201 submissions')}
            </div>
          </div>
        </ModuleShell>
      )

    case 'procurement':
      return (
        <ModuleShell title="Module 8 — Preferential Procurement" desc="Supplier spend by B-BBEE level and empowerment status.">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {zar('Total Measured Procurement Spend', 'totalProcurementSpend')}
              {zar('Total Procurement Spend (incl. exemptions)', 'totalProcurementGross')}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-slate-200 rounded-lg">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 text-xs text-slate-500 font-semibold">Supplier Category</th>
                    <th className="p-3 text-xs text-slate-500 font-semibold text-center">No. Suppliers</th>
                    <th className="p-3 text-xs text-slate-500 font-semibold text-right">Spend (ZAR)</th>
                    <th className="p-3 text-xs text-slate-500 font-semibold text-right">% of Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ['EME / QSE (≤51% Black Owned)', 'eme'],
                    ['51%+ Black-Owned', 'black51'],
                    ['30%+ Black Women-Owned', 'blackWomen30'],
                    ['B-BBEE Level 1', 'level1'],
                    ['B-BBEE Level 2', 'level2'],
                    ['B-BBEE Level 3', 'level3'],
                    ['B-BBEE Level 4', 'level4'],
                    ['Non-compliant / Unrecognised', 'nonCompliant'],
                  ].map(([label, key]) => (
                    <tr key={key}>
                      <td className="p-3 text-slate-700">{label}</td>
                      <td className="p-2">
                        <input type="number" value={f(`proc_${key}_count`)} onChange={e => onChange(`proc_${key}_count`, e.target.value)} disabled={readOnly} className="input-base text-center px-2 py-1 text-xs" />
                      </td>
                      <td className="p-2">
                        <input type="number" value={f(`proc_${key}_spend`)} onChange={e => onChange(`proc_${key}_spend`, e.target.value)} disabled={readOnly} className="input-base text-right px-2 py-1 text-xs" />
                      </td>
                      <td className="p-2">
                        <input type="number" value={f(`proc_${key}_pct`)} onChange={e => onChange(`proc_${key}_pct`, e.target.value)} disabled={readOnly} className="input-base text-right px-2 py-1 text-xs" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ModuleShell>
      )

    case 'imports':
      return (
        <ModuleShell title="Module 9 — Imports" desc="Import spend exclusions from preferential procurement.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zar('Total Import Spend', 'totalImportSpend')}
            {zar('Spend on Goods Not Available in SA', 'goodsNotInSa')}
            {zar('Spend on Capital Goods (Machinery)', 'capitalGoods')}
            {zar('Government Mandated Imports', 'govtMandated')}
            {field('Import Percentage of Procurement (%)', 'importPct', 'number')}
            {field('Countries of Origin (comma separated)', 'countriesOfOrigin')}
          </div>
        </ModuleShell>
      )

    case 'enterpriseDevelopment':
      return (
        <ModuleShell title="Module 10 — Enterprise Development" desc="Contributions to beneficiary black-owned enterprises.">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {zar('Total ED Contributions', 'totalEdContrib')}
              {field('Number of ED Beneficiaries', 'edBeneficiaries', 'number')}
            </div>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Beneficiary Details</div>
              {[1, 2, 3].map(i => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 border-b border-slate-100 last:border-0">
                  <Input label={`Beneficiary ${i} Name`} value={f(`ed_name_${i}`)} onChange={e => onChange(`ed_name_${i}`, e.target.value)} disabled={readOnly} />
                  <Input label="Reg Number" value={f(`ed_reg_${i}`)} onChange={e => onChange(`ed_reg_${i}`, e.target.value)} disabled={readOnly} />
                  <Input label="Contribution (ZAR)" type="number" value={f(`ed_amount_${i}`)} onChange={e => onChange(`ed_amount_${i}`, e.target.value)} disabled={readOnly} />
                </div>
              ))}
            </div>
          </div>
        </ModuleShell>
      )

    case 'socialDevelopment':
      return (
        <ModuleShell title="Module 11 — Social Development" desc="CSI and socioeconomic development contributions.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zar('Total SED Contributions', 'totalSedContrib')}
            {field('Number of Beneficiaries', 'sedBeneficiaries', 'number')}
            {field('Focus Area', 'sedFocusArea', 'text', 'e.g. Education, Healthcare, Environment')}
            {field('Project Name', 'sedProjectName')}
            {zar('Monetary Contributions', 'sedMonetary')}
            {zar('In-Kind Contributions (at cost)', 'sedInKind')}
            {field('Verification Body', 'sedVerificationBody')}
            {field('NPO Registration Number', 'sedNpoReg')}
          </div>
        </ModuleShell>
      )

    case 'definitions':
      return (
        <ModuleShell title="Definitions — Reference" desc="Key B-BBEE definitions and sector code references.">
          <div className="space-y-4">
            {[
              ['Black Person', 'Africans, Coloureds and Indians who are citizens of South Africa by birth or descent, or who became citizens before 27 April 1994.'],
              ['Measured Entity', 'A juristic person, enterprise, agency, association or other entity which is required to measure and report its B-BBEE compliance in terms of applicable sector codes.'],
              ['EME', 'Exempted Micro Enterprise — an entity with annual turnover of R10 million or less. Automatically qualifies as a Level 4 contributor (or Level 1 if ≥51% black-owned; Level 2 if ≥30% black women-owned).'],
              ['QSE', 'Qualifying Small Enterprise — an entity with annual turnover between R10 million and R50 million. Must comply with four of the seven B-BBEE elements.'],
              ['Generic Entity', 'An entity with an annual turnover of more than R50 million must comply with all seven B-BBEE elements.'],
              ['Flow-Through Principle', 'When a Measured Entity is owned by another entity, the percentage of black ownership flows through from the holding entity to the Measured Entity.'],
              ['Modified Flow-Through Principle', 'Applied to listed companies, broad-based schemes, and certain trusts where the full flow-through principle cannot be applied.'],
              ['ESOP', 'Employee Share Ownership Programme — an ownership scheme where the majority of participants are black employees.'],
            ].map(([term, def]) => (
              <div key={term} className="border border-slate-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-navy-800 mb-1">{term}</h4>
                <p className="text-sm text-slate-600">{def}</p>
              </div>
            ))}
          </div>
        </ModuleShell>
      )

    default:
      return <div className="text-slate-400 text-sm">Module not yet implemented.</div>
  }
}

function ModuleShell({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 mt-0.5">{desc}</p>
      </div>
      {children}
    </div>
  )
}

function OwnershipValidator({ data }: { data: Record<string, string> }) {
  const total = ['blackOwnership', 'whiteOwnership', 'foreignOwnership', 'otherOwnership']
    .map(k => parseFloat(data[k] || '0'))
    .reduce((a, b) => a + b, 0)

  if (total === 0) return null
  const ok = Math.abs(total - 100) < 0.01

  return (
    <div className={`mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
      {ok
        ? <><CheckCircle className="h-4 w-4" /> Ownership totals 100% ✓</>
        : <><AlertCircle className="h-4 w-4" /> Ownership totals {total.toFixed(2)}% — must equal 100%</>
      }
    </div>
  )
}
