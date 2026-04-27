import { Eye, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, ConfirmDialog, EmptyState, FormField, Modal, Spinner } from '../components/UI'
import { orderService, productService, supplierService, warehouseService } from '../services/api'
import { formatCurrency } from '../utils/currency'

const empty = { supplierId: '', warehouseId: '', expectedDelivery: '', shippingAddress: '', notes: '', items: [] }
const STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [filtered, setFiltered] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [viewModal, setViewModal] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([orderService.getAll(), supplierService.getAll(), warehouseService.getAll(), productService.getAll()])
      .then(([o, s, w, p]) => { setOrders(o); setFiltered(o); setSuppliers(s); setWarehouses(w); setProducts(p) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(orders.filter(o =>
      (o.orderNumber?.toLowerCase().includes(q) || o.supplierName?.toLowerCase().includes(q)) &&
      (!statusFilter || o.status === statusFilter)
    ))
  }, [search, statusFilter, orders])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { productId: '', quantity: 1 }] }))
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }))
  const setItem = (i, k, v) => setForm(f => {
    const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }
  })

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {
        supplierId: form.supplierId || null,
        warehouseId: form.warehouseId || null,
        expectedDelivery: form.expectedDelivery || null,
        shippingAddress: form.shippingAddress,
        notes: form.notes,
        items: form.items.filter(i => i.productId).map(i => ({ productId: parseInt(i.productId), quantity: parseInt(i.quantity) || 1 }))
      }
      await orderService.create(payload)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleStatusChange = async (id, status) => {
    await orderService.updateStatus(id, status); load()
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await orderService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Orders</h1><p className="page-subtitle">{orders.length} total orders</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} />New Order</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex gap-2 items-center">
            <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <select className="form-control" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} orders</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Order #</th><th>Supplier</th><th>Warehouse</th><th>Amount</th><th>Expected Delivery</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id}>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}>{o.orderNumber}</span></td>
                    <td>{o.supplierName || '—'}</td>
                    <td>{o.warehouseName || '—'}</td>
                    <td><strong>{formatCurrency(o.totalAmount)}</strong></td>
                    <td style={{ fontSize: 12 }}>{o.expectedDelivery ? new Date(o.expectedDelivery).toLocaleDateString() : '—'}</td>
                    <td>
                      <select value={o.status} onChange={e => handleStatusChange(o.id, e.target.value)}
                        className="form-control" style={{ width: 130, fontSize: 12, padding: '4px 8px' }}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setViewModal(o)}><Eye size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(o.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon={ShoppingCart} title="No orders found" message="Create your first order to get started" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create New Order" size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Creating...' : 'Create Order'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Supplier">
            <select className="form-control" value={form.supplierId} onChange={e => set('supplierId', e.target.value)}>
              <option value="">Select supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </FormField>
          <FormField label="Destination Warehouse">
            <select className="form-control" value={form.warehouseId} onChange={e => set('warehouseId', e.target.value)}>
              <option value="">Select warehouse</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </FormField>
          <FormField label="Expected Delivery"><input className="form-control" type="date" value={form.expectedDelivery} onChange={e => set('expectedDelivery', e.target.value)} /></FormField>
          <FormField label="Shipping Address"><input className="form-control" value={form.shippingAddress} onChange={e => set('shippingAddress', e.target.value)} placeholder="Delivery address" /></FormField>
        </div>
        <FormField label="Notes"><textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Order notes..." rows={2} /></FormField>

        <div style={{ marginTop: 16 }}>
          <div className="flex justify-between items-center mb-4">
            <label className="form-label" style={{ margin: 0 }}>Order Items</label>
            <button className="btn btn-secondary btn-sm" onClick={addItem}><Plus size={13} />Add Item</button>
          </div>
          {form.items.map((item, i) => (
            <div key={i} className="flex gap-2 mb-4" style={{ alignItems: 'flex-end' }}>
              <div style={{ flex: 2 }}>
                <select className="form-control" value={item.productId} onChange={e => setItem(i, 'productId', e.target.value)}>
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.unitPrice)}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <input className="form-control" type="number" min="1" value={item.quantity} onChange={e => setItem(i, 'quantity', e.target.value)} placeholder="Qty" />
              </div>
              <button className="btn btn-danger btn-sm btn-icon" onClick={() => removeItem(i)}><Trash2 size={13} /></button>
            </div>
          ))}
          {form.items.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 12, background: '#f8fafc', borderRadius: 8 }}>No items added yet. Click "Add Item" to add products.</p>}
        </div>
      </Modal>

      {/* View Order Modal */}
      <Modal open={!!viewModal} onClose={() => setViewModal(null)} title={`Order ${viewModal?.orderNumber}`} size="modal-lg"
        footer={<button className="btn btn-secondary" onClick={() => setViewModal(null)}>Close</button>}>
        {viewModal && (
          <div>
            <div className="grid-2" style={{ marginBottom: 16 }}>
              <div><div className="form-label">Supplier</div><div>{viewModal.supplierName || '—'}</div></div>
              <div><div className="form-label">Warehouse</div><div>{viewModal.warehouseName || '—'}</div></div>
              <div><div className="form-label">Status</div><Badge status={viewModal.status} /></div>
              <div><div className="form-label">Total Amount</div><strong>{formatCurrency(viewModal.totalAmount)}</strong></div>
              <div><div className="form-label">Order Date</div><div>{viewModal.orderDate ? new Date(viewModal.orderDate).toLocaleDateString() : '—'}</div></div>
              <div><div className="form-label">Expected Delivery</div><div>{viewModal.expectedDelivery ? new Date(viewModal.expectedDelivery).toLocaleDateString() : '—'}</div></div>
            </div>
            {viewModal.shippingAddress && <div style={{ marginBottom: 16 }}><div className="form-label">Shipping Address</div><div>{viewModal.shippingAddress}</div></div>}
            {viewModal.notes && <div style={{ marginBottom: 16 }}><div className="form-label">Notes</div><div>{viewModal.notes}</div></div>}
            {viewModal.items?.length > 0 && (
              <div>
                <div className="form-label">Items</div>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
                  <thead><tr><th style={{ textAlign: 'left', padding: '6px 12px', background: '#f8fafc', fontSize: 11 }}>Product</th><th style={{ textAlign: 'right', padding: '6px 12px', background: '#f8fafc', fontSize: 11 }}>Qty</th><th style={{ textAlign: 'right', padding: '6px 12px', background: '#f8fafc', fontSize: 11 }}>Unit Price</th><th style={{ textAlign: 'right', padding: '6px 12px', background: '#f8fafc', fontSize: 11 }}>Total</th></tr></thead>
                  <tbody>
                    {viewModal.items.map((item, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '8px 12px' }}>{item.productName}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{item.quantity}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>{formatCurrency(item.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Order" message="This action cannot be undone. Delete this order?" loading={deleting} />
    </div>
  )
}
