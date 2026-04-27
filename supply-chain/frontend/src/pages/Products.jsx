import { BoxIcon, Edit2, Plus, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, ConfirmDialog, EmptyState, FormField, Modal, Spinner } from '../components/UI'
import { productService, supplierService } from '../services/api'
import { formatCurrency } from '../utils/currency'

const empty = { sku: '', name: '', description: '', category: '', unitPrice: '', unit: 'piece', supplierId: '' }
const CATEGORIES = ['Electronics', 'Auto Parts', 'Industrial', 'Food & Beverage', 'Textiles', 'Chemicals', 'Machinery', 'Other']

export default function Products() {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([productService.getAll(), supplierService.getAll()])
      .then(([p, s]) => { setItems(p); setFiltered(p); setSuppliers(s) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i =>
      (i.name.toLowerCase().includes(q) || i.sku?.toLowerCase().includes(q)) &&
      (!catFilter || i.category === catFilter)
    ))
  }, [search, catFilter, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ ...item, unitPrice: item.unitPrice || '', supplierId: item.supplierId || '' }); setEditing(item.id); setModal(true) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, unitPrice: parseFloat(form.unitPrice) || null, supplierId: form.supplierId || null }
      if (editing) await productService.update(editing, payload)
      else await productService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await productService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  const categories = [...new Set(items.map(i => i.category).filter(Boolean))]

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Products</h1><p className="page-subtitle">{items.length} products in catalog</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Product</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex gap-2 items-center">
            <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search by name or SKU..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <select className="form-control" style={{ width: 160 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} results</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th>Unit Price</th><th>Unit</th><th>Supplier</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600 }}>{p.sku}</span></td>
                    <td><div><strong>{p.name}</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.description}</div></div></td>
                    <td><span className="chip">{p.category}</span></td>
                    <td><strong>{formatCurrency(p.unitPrice)}</strong></td>
                    <td>{p.unit}</td>
                    <td>{p.supplierName || '—'}</td>
                    <td><Badge status={p.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(p)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(p.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8}><EmptyState icon={BoxIcon} title="No products found" message="Add products to your catalog" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Product' : 'Add Product'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="SKU *"><input className="form-control" value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="PROD-001" disabled={!!editing} /></FormField>
          <FormField label="Product Name *"><input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Product name" /></FormField>
          <FormField label="Category">
            <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>
          <FormField label="Supplier">
            <select className="form-control" value={form.supplierId} onChange={e => set('supplierId', e.target.value)}>
              <option value="">No supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </FormField>
          <FormField label="Unit Price (₹)"><input className="form-control" type="number" step="0.01" value={form.unitPrice} onChange={e => set('unitPrice', e.target.value)} placeholder="0.00" /></FormField>
          <FormField label="Unit">
            <select className="form-control" value={form.unit} onChange={e => set('unit', e.target.value)}>
              {['piece', 'kg', 'liter', 'box', 'pallet', 'set'].map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label="Description"><textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Product description..." rows={2} /></FormField>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Product" message="Are you sure you want to deactivate this product?" loading={deleting} />
    </div>
  )
}
