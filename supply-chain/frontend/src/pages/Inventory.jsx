import React, { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, AlertTriangle, Package } from 'lucide-react'
import { inventoryService, productService, warehouseService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { productId: '', warehouseId: '', quantity: '', reorderLevel: '' }

export default function Inventory() {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showLowStock, setShowLowStock] = useState(false)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([inventoryService.getAll(), productService.getAll(), warehouseService.getAll()])
      .then(([inv, prod, wh]) => { setItems(inv); setFiltered(inv); setProducts(prod); setWarehouses(wh) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i =>
      (i.productName?.toLowerCase().includes(q) || i.sku?.toLowerCase().includes(q) || i.warehouseName?.toLowerCase().includes(q)) &&
      (!showLowStock || i.lowStock)
    ))
  }, [search, showLowStock, items])

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true) }
  const openEdit = (item) => { setForm({ id: item.id, productId: item.productId || '', warehouseId: item.warehouseId || '', quantity: item.quantity || '', reorderLevel: item.reorderLevel || '' }); setEditing(item.id); setModal(true) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, quantity: parseInt(form.quantity) || 0, reorderLevel: parseInt(form.reorderLevel) || 0 }
      if (editing) await inventoryService.update(editing, payload)
      else await inventoryService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await inventoryService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  const lowStockCount = items.filter(i => i.lowStock).length

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Inventory</h1><p className="page-subtitle">{items.length} records across all warehouses</p></div>
        <div className="flex gap-2">
          {lowStockCount > 0 && (
            <button className={`btn ${showLowStock ? 'btn-danger' : 'btn-secondary'}`} onClick={() => setShowLowStock(v => !v)}>
              <AlertTriangle size={15} />{lowStockCount} Low Stock
            </button>
          )}
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Inventory</button>
        </div>
      </div>

      {lowStockCount > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
          <AlertTriangle size={16} /><strong>{lowStockCount} items</strong> are below reorder level and need restocking.
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search by product or warehouse..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} records</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>SKU</th><th>Product</th><th>Warehouse</th><th>Quantity</th><th>Reorder Level</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(inv => (
                  <tr key={inv.id} className={inv.lowStock ? 'low-stock-row' : ''}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{inv.sku}</span></td>
                    <td><strong>{inv.productName}</strong></td>
                    <td>{inv.warehouseName}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <strong style={{ color: inv.lowStock ? 'var(--danger)' : 'inherit' }}>{inv.quantity}</strong>
                        {inv.lowStock && <AlertTriangle size={14} color="var(--danger)" />}
                      </div>
                    </td>
                    <td>{inv.reorderLevel}</td>
                    <td><Badge status={inv.lowStock ? 'LOW' : 'ACTIVE'} /></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inv.updatedAt ? new Date(inv.updatedAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(inv)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(inv.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8}><EmptyState icon={Package} title="No inventory records" message="Add inventory to track your stock" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Inventory' : 'Add Inventory'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Product *">
            <select className="form-control" value={form.productId} onChange={e => set('productId', e.target.value)}>
              <option value="">Select product</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </FormField>
          <FormField label="Warehouse *">
            <select className="form-control" value={form.warehouseId} onChange={e => set('warehouseId', e.target.value)}>
              <option value="">Select warehouse</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </FormField>
          <FormField label="Quantity *"><input className="form-control" type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="0" min="0" /></FormField>
          <FormField label="Reorder Level"><input className="form-control" type="number" value={form.reorderLevel} onChange={e => set('reorderLevel', e.target.value)} placeholder="0" min="0" /></FormField>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Inventory" message="Remove this inventory record?" loading={deleting} />
    </div>
  )
}
