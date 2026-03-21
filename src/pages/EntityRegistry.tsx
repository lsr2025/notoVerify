import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Building2, Trash2, FileText } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { useEntityStore } from '@/store/entityStore'
import { useAuthStore } from '@/store/authStore'
import { SECTOR_CODES, type SectorCode } from '@/types'
import { formatDate, FINANCIAL_YEARS as FYS } from '@/lib/utils'

export default function EntityRegistry() {
  const { user } = useAuthStore()
  const { entities, loading, fetchEntities, addEntity, deleteEntity } = useEntityStore()

  const [search, setSearch] = useState('')
  const [sectorFilter, setSectorFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', registrationNumber: '', sectorCode: 'Generic DTI' as SectorCode, financialYearEnd: FYS[0],
  })

  useEffect(() => { fetchEntities() }, [])

  const filtered = entities.filter((e) => {
    const q = search.toLowerCase()
    return (
      (!q || e.name.toLowerCase().includes(q) || e.registrationNumber.includes(q)) &&
      (!sectorFilter || e.sectorCode === sectorFilter)
    )
  })

  const handleAdd = async () => {
    if (!form.name || !form.registrationNumber) return
    setSaving(true)
    await addEntity(form, user!.id)
    setSaving(false)
    setShowModal(false)
    setForm({ name: '', registrationNumber: '', sectorCode: 'Generic DTI', financialYearEnd: FYS[0] })
  }

  const sectorColor: Record<SectorCode, string> = {
    'Generic DTI':       'info',
    'Construction':      'warning',
    'ICT':               'success',
    'Agricultural':      'default',
    'Financial Services':'muted',
  } as Record<SectorCode, string>

  return (
    <div className="flex flex-col h-full">
      <Header title="Entity Registry" subtitle="Managed measured entities" />

      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or reg number..."
              className="input-base pl-9"
            />
          </div>
          <select
            value={sectorFilter}
            onChange={e => setSectorFilter(e.target.value)}
            className="input-base w-auto min-w-[180px]"
          >
            <option value="">All sectors</option>
            {SECTOR_CODES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {user?.role !== 'analyst' && (
            <Button onClick={() => setShowModal(true)}>
              <Plus className="h-4 w-4" /> Add Entity
            </Button>
          )}
        </div>

        {/* Table */}
        <Card padding={false}>
          {loading ? (
            <div className="py-16 text-center text-slate-400 text-sm">Loading entities…</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Building2 className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No entities found.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Entity Name</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Reg Number</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sector</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">FY End</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Added</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((entity) => (
                  <tr key={entity.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{entity.name}</td>
                    <td className="px-5 py-3.5 text-slate-600 font-mono text-xs">{entity.registrationNumber}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={(sectorColor[entity.sectorCode] ?? 'default') as any}>{entity.sectorCode}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{entity.financialYearEnd}</td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">{formatDate(entity.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 justify-end">
                        <Link to={`/submissions/new?entityId=${entity.id}`}>
                          <Button variant="ghost" size="sm" title="New submission">
                            <FileText className="h-4 w-4" />
                          </Button>
                        </Link>
                        {user?.role === 'admin' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteEntity(entity.id)}
                            className="text-red-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <p className="text-xs text-slate-400">{filtered.length} of {entities.length} entities shown</p>
      </div>

      {/* Add entity modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Add Measured Entity"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleAdd} loading={saving}>Save Entity</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Entity Name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Khumalo Construction (Pty) Ltd"
          />
          <Input
            label="CIPC Registration Number"
            value={form.registrationNumber}
            onChange={e => setForm(f => ({ ...f, registrationNumber: e.target.value }))}
            placeholder="e.g. 2019/123456/07"
          />
          <Select
            label="Sector Code"
            value={form.sectorCode}
            onChange={e => setForm(f => ({ ...f, sectorCode: e.target.value as SectorCode }))}
            options={SECTOR_CODES.map(s => ({ value: s, label: s }))}
          />
          <Select
            label="Financial Year End"
            value={form.financialYearEnd}
            onChange={e => setForm(f => ({ ...f, financialYearEnd: e.target.value }))}
            options={FYS.map(y => ({ value: y, label: y }))}
          />
        </div>
      </Modal>
    </div>
  )
}
