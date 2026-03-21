// @ts-nocheck
import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { useEntityStore } from '@/store/entityStore'
import { useSubmissionStore } from '@/store/submissionStore'
import { useAuthStore } from '@/store/authStore'
import { FINANCIAL_YEARS } from '@/lib/utils'

export default function NewSubmission() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user } = useAuthStore()
  const { entities, fetchEntities } = useEntityStore()
  const { createSubmission } = useSubmissionStore()

  const [entityId, setEntityId] = useState(params.get('entityId') || '')
  const [financialYear, setFinancialYear] = useState(FINANCIAL_YEARS[0])
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchEntities() }, [])

  const selectedEntity = entities.find(e => e.id === entityId)

  const handleCreate = async () => {
    if (!entityId || !selectedEntity) return
    setSaving(true)
    const sub = await createSubmission({
      entityId,
      entityName: selectedEntity.name,
      financialYear,
      sectorCode: selectedEntity.sectorCode,
    }, user!.id)
    navigate(`/submissions/${sub.id}`)
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="New Submission" subtitle="Start a B-BBEE data submission" />
      <div className="flex-1 p-6">
        <Card className="max-w-lg">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Submission Details</h3>
          <div className="space-y-4">
            <Select
              label="Measured Entity"
              value={entityId}
              onChange={e => setEntityId(e.target.value)}
              placeholder="Select entity..."
              options={entities.map(e => ({ value: e.id, label: e.name }))}
            />
            {selectedEntity && (
              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 space-y-1">
                <p><span className="font-medium">Reg No:</span> {selectedEntity.registrationNumber}</p>
                <p><span className="font-medium">Sector:</span> {selectedEntity.sectorCode}</p>
              </div>
            )}
            <Select
              label="Financial Year"
              value={financialYear}
              onChange={e => setFinancialYear(e.target.value)}
              options={FINANCIAL_YEARS.map(y => ({ value: y, label: y }))}
            />
          </div>
          <div className="flex gap-2 mt-6">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving} disabled={!entityId}>
              Create Submission
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
