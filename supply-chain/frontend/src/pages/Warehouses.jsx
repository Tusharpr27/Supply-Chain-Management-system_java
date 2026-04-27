import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, Warehouse } from 'lucide-react'
import { warehouseService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { name: '', location: '', city: '', country: '', capacity: '', managerName: '' }

export default function Warehouses() {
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

  const load = () => { setLoading(true); warehouseService.getAll().then(d => { setItems(d); setFiltered(d) }).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i => i.name.toLowerCase().includes(q) || i.city?.toLowerCase().includes(q)))
  }, [search, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ ...item, capacity: item.capacity || '' }); setEditing(item.id); setModal(true) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, capacity: parseInt(form.capacity) || null }
      if (editing) await warehouseService.update(editing, payload)
      else await warehouseService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await warehouseService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Warehouses</h1><p className="page-subtitle">{items.length} storage locations</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Warehouse</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search warehouses..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} results</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Name</th><th>Location</th><th>Manager</th><th>Capacity</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(w => (
                  <tr key={w.id}>
                    <td><strong>{w.name}</strong></td>
                    <td>{[w.location, w.city, w.country].filter(Boolean).join(', ')}</td>
                    <td>{w.managerName || '—'}</td>
                    <td>{w.capacity ? w.capacity.toLocaleString() + ' units' : '—'}</td>
                    <td><Badge status={w.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(w)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(w.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={6}><EmptyState icon={Warehouse} title="No warehouses found" message="Add your first warehouse to get started" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Warehouse' : 'Add Warehouse'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Warehouse Name *"><input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Central Hub" /></FormField>
          <FormField label="Manager Name"><input className="form-control" value={form.managerName} onChange={e => set('managerName', e.target.value)} placeholder="Manager name" /></FormField>
          <FormField label="City"><input className="form-control" value={form.city} onChange={e => set('city', e.target.value)} placeholder="City" /></FormField>
          <FormField label="Country"><input className="form-control" value={form.country} onChange={e => set('country', e.target.value)} placeholder="Country" /></FormField>
          <FormField label="Capacity (units)"><input className="form-control" type="number" value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="50000" /></FormField>
        </div>
        <FormField label="Address / Location"><input className="form-control" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Street address" /></FormField>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Warehouse" message="Are you sure you want to deactivate this warehouse?" loading={deleting} />
    </div>
  )
}
