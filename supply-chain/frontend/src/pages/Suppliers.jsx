import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, Users } from 'lucide-react'
import { supplierService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { name: '', contactPerson: '', email: '', phone: '', address: '', city: '', country: '' }

export default function Suppliers() {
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

  const load = () => {
    setLoading(true)
    supplierService.getAll().then(data => { setItems(data); setFiltered(data) }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i => i.name.toLowerCase().includes(q) || i.email?.toLowerCase().includes(q) || i.city?.toLowerCase().includes(q)))
  }, [search, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ ...item }); setEditing(item.id); setModal(true) }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editing) await supplierService.update(editing, form)
      else await supplierService.create(form)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await supplierService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Suppliers</h1><p className="page-subtitle">{items.length} total suppliers</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Supplier</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-input-wrap">
            <Search size={15} />
            <input className="form-control search-input" placeholder="Search suppliers..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} results</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Name</th><th>Contact Person</th><th>Email</th><th>Phone</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.contactPerson}</td>
                    <td><a href={`mailto:${s.email}`} style={{ color: 'var(--primary)' }}>{s.email}</a></td>
                    <td>{s.phone}</td>
                    <td>{[s.city, s.country].filter(Boolean).join(', ')}</td>
                    <td><Badge status={s.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(s)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(s.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon={Users} title="No suppliers found" message="Add your first supplier to get started" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Company Name *"><input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Company name" /></FormField>
          <FormField label="Contact Person"><input className="form-control" value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} placeholder="Contact name" /></FormField>
          <FormField label="Email"><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@company.com" /></FormField>
          <FormField label="Phone"><input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1-555-0100" /></FormField>
          <FormField label="City"><input className="form-control" value={form.city} onChange={e => set('city', e.target.value)} placeholder="City" /></FormField>
          <FormField label="Country"><input className="form-control" value={form.country} onChange={e => set('country', e.target.value)} placeholder="Country" /></FormField>
        </div>
        <FormField label="Address"><input className="form-control" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Street address" /></FormField>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Supplier" message="Are you sure you want to deactivate this supplier?" loading={deleting} />
    </div>
  )
}
