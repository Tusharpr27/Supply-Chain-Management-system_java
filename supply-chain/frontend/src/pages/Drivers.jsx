import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, User } from 'lucide-react'
import { driverService, vehicleService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { name: '', licenseNumber: '', phone: '', email: '', status: 'AVAILABLE', vehicleId: '' }

export default function Drivers() {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([driverService.getAll(), vehicleService.getAll()])
      .then(([d, v]) => { setItems(d); setFiltered(d); setVehicles(v) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i => i.name.toLowerCase().includes(q) || i.licenseNumber?.toLowerCase().includes(q)))
  }, [search, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ ...item, vehicleId: item.vehicleId || '' }); setEditing(item.id); setModal(true) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, vehicleId: form.vehicleId || null }
      if (editing) await driverService.update(editing, payload)
      else await driverService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await driverService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Drivers</h1><p className="page-subtitle">{items.length} registered drivers</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Driver</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search drivers..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} results</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Name</th><th>License #</th><th>Phone</th><th>Email</th><th>Assigned Vehicle</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(d => (
                  <tr key={d.id}>
                    <td><strong>{d.name}</strong></td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.licenseNumber}</span></td>
                    <td>{d.phone}</td>
                    <td><a href={`mailto:${d.email}`} style={{ color: 'var(--primary)' }}>{d.email}</a></td>
                    <td>{d.vehiclePlate ? <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{d.vehiclePlate}</span> : '—'}</td>
                    <td><Badge status={d.status} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(d)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(d.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon={User} title="No drivers found" message="Register drivers to assign to shipments" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Driver' : 'Add Driver'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Full Name *"><input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Driver name" /></FormField>
          <FormField label="License Number"><input className="form-control" value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} placeholder="DL-00000" /></FormField>
          <FormField label="Phone"><input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1-555-0000" /></FormField>
          <FormField label="Email"><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="driver@company.com" /></FormField>
          <FormField label="Assigned Vehicle">
            <select className="form-control" value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
              <option value="">No vehicle</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.licensePlate} — {v.make} {v.model}</option>)}
            </select>
          </FormField>
          {editing && (
            <FormField label="Status">
              <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                {['AVAILABLE', 'ON_TRIP', 'OFF_DUTY'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </FormField>
          )}
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Remove Driver" message="Deactivate this driver?" loading={deleting} />
    </div>
  )
}
