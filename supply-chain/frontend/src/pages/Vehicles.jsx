import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, Truck } from 'lucide-react'
import { vehicleService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { licensePlate: '', type: 'TRUCK', make: '', model: '', year: '', capacity: '', status: 'AVAILABLE' }

export function Vehicles() {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => { setLoading(true); vehicleService.getAll().then(d => { setItems(d); setFiltered(d) }).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i => i.licensePlate?.toLowerCase().includes(q) || i.make?.toLowerCase().includes(q) || i.model?.toLowerCase().includes(q)))
  }, [search, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ ...item, year: item.year || '', capacity: item.capacity || '' }); setEditing(item.id); setModal(true) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, year: parseInt(form.year) || null, capacity: parseFloat(form.capacity) || null }
      if (editing) await vehicleService.update(editing, payload)
      else await vehicleService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await vehicleService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Vehicles</h1><p className="page-subtitle">{items.length} vehicles in fleet</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Vehicle</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search vehicles..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} results</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>License Plate</th><th>Type</th><th>Make & Model</th><th>Year</th><th>Capacity (kg)</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(v => (
                  <tr key={v.id}>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{v.licensePlate}</span></td>
                    <td><Badge status={v.type} /></td>
                    <td>{[v.make, v.model].filter(Boolean).join(' ')}</td>
                    <td>{v.year || '—'}</td>
                    <td>{v.capacity ? v.capacity.toLocaleString() : '—'}</td>
                    <td><Badge status={v.status} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(v)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(v.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon={Truck} title="No vehicles found" message="Add vehicles to your fleet" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Vehicle' : 'Add Vehicle'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="License Plate *"><input className="form-control" value={form.licensePlate} onChange={e => set('licensePlate', e.target.value)} placeholder="TRK-001" disabled={!!editing} /></FormField>
          <FormField label="Vehicle Type">
            <select className="form-control" value={form.type} onChange={e => set('type', e.target.value)}>
              {['TRUCK', 'VAN', 'MOTORCYCLE'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Make"><input className="form-control" value={form.make} onChange={e => set('make', e.target.value)} placeholder="Volvo, Ford..." /></FormField>
          <FormField label="Model"><input className="form-control" value={form.model} onChange={e => set('model', e.target.value)} placeholder="Model name" /></FormField>
          <FormField label="Year"><input className="form-control" type="number" value={form.year} onChange={e => set('year', e.target.value)} placeholder="2024" /></FormField>
          <FormField label="Capacity (kg)"><input className="form-control" type="number" value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="20000" /></FormField>
          {editing && (
            <FormField label="Status">
              <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                {['AVAILABLE', 'IN_USE', 'MAINTENANCE'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </FormField>
          )}
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Remove Vehicle" message="Deactivate this vehicle from the fleet?" loading={deleting} />
    </div>
  )
}
