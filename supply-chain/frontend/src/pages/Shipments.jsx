import React, { useState, useEffect } from 'react'
import { Plus, Search, Trash2, Truck, Eye, MapPin } from 'lucide-react'
import { shipmentService, orderService, vehicleService, driverService } from '../services/api'
import { Modal, Spinner, Badge, ConfirmDialog, EmptyState, FormField } from '../components/UI'

const empty = { orderId: '', vehicleId: '', driverId: '', estimatedArrival: '', origin: '', destination: '', notes: '' }
const STATUSES = ['PREPARING', 'IN_TRANSIT', 'DELIVERED', 'RETURNED']

export default function Shipments() {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [orders, setOrders] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [createModal, setCreateModal] = useState(false)
  const [viewShipment, setViewShipment] = useState(null)
  const [trackingModal, setTrackingModal] = useState(null)
  const [form, setForm] = useState(empty)
  const [trackForm, setTrackForm] = useState({ location: '', status: 'IN_TRANSIT', description: '', latitude: '', longitude: '' })
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([shipmentService.getAll(), orderService.getAll(), vehicleService.getAll(), driverService.getAll()])
      .then(([s, o, v, d]) => {
        setItems(s); setFiltered(s)
        setOrders(o.filter(x => ['PENDING','PROCESSING'].includes(x.status)))
        setVehicles(v.filter(x => x.status === 'AVAILABLE' || x.status === 'IN_USE'))
        setDrivers(d.filter(x => x.active))
      })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(items.filter(i =>
      (i.trackingNumber?.toLowerCase().includes(q) || i.driverName?.toLowerCase().includes(q) || i.destination?.toLowerCase().includes(q)) &&
      (!statusFilter || i.status === statusFilter)
    ))
  }, [search, statusFilter, items])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleCreate = async () => {
    setSaving(true)
    try {
      await shipmentService.create({
        ...form,
        orderId: form.orderId || null,
        vehicleId: form.vehicleId || null,
        driverId: form.driverId || null,
        estimatedArrival: form.estimatedArrival || null
      })
      setCreateModal(false); setForm(empty); load()
    } finally { setSaving(false) }
  }

  const handleStatusChange = async (id, status) => {
    await shipmentService.updateStatus(id, status); load()
  }

  const handleAddTracking = async () => {
    setSaving(true)
    try {
      await shipmentService.addTracking(trackingModal.id, {
        ...trackForm,
        latitude: trackForm.latitude ? parseFloat(trackForm.latitude) : null,
        longitude: trackForm.longitude ? parseFloat(trackForm.longitude) : null
      })
      setTrackingModal(null)
      setTrackForm({ location: '', status: 'IN_TRANSIT', description: '', latitude: '', longitude: '' })
      load()
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await shipmentService.delete(deleteId); setDeleteId(null); load() }
    finally { setDeleting(false) }
  }

  const dotClass = (status) => {
    if (status === 'DELIVERED') return 'delivered'
    if (status === 'IN_TRANSIT' || status === 'PICKED_UP') return 'in-transit'
    return ''
  }

  return (
    <div className="content">
      <div className="page-header">
        <div><h1 className="page-title">Shipments</h1><p className="page-subtitle">{items.length} total shipments</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(empty); setCreateModal(true) }}><Plus size={16} />New Shipment</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex gap-2 items-center">
            <div className="search-input-wrap"><Search size={15} /><input className="form-control search-input" placeholder="Search shipments..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <select className="form-control" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} shipments</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Tracking #</th><th>Route</th><th>Driver</th><th>Vehicle</th><th>Est. Arrival</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}>{s.trackingNumber}</span></td>
                    <td><div style={{ fontSize: 12 }}><div style={{ fontWeight: 600 }}>{s.origin}</div><div style={{ color: 'var(--text-muted)' }}>→ {s.destination}</div></div></td>
                    <td>{s.driverName || '—'}</td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{s.vehiclePlate || '—'}</span></td>
                    <td style={{ fontSize: 12 }}>{s.estimatedArrival ? new Date(s.estimatedArrival).toLocaleDateString() : '—'}</td>
                    <td>
                      <select value={s.status} onChange={e => handleStatusChange(s.id, e.target.value)}
                        className="form-control" style={{ width: 130, fontSize: 12, padding: '4px 8px' }}>
                        {STATUSES.map(st => <option key={st} value={st}>{st.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm btn-icon" title="View Details" onClick={() => setViewShipment(s)}><Eye size={13} /></button>
                        <button className="btn btn-primary btn-sm btn-icon" title="Add Tracking" onClick={() => setTrackingModal(s)}><MapPin size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteId(s.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon={Truck} title="No shipments found" message="Create a shipment to start tracking deliveries" /></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Shipment Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create New Shipment" size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setCreateModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Creating...' : 'Create Shipment'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Linked Order">
            <select className="form-control" value={form.orderId} onChange={e => set('orderId', e.target.value)}>
              <option value="">No linked order</option>
              {orders.map(o => <option key={o.id} value={o.id}>{o.orderNumber} — {o.supplierName || 'N/A'}</option>)}
            </select>
          </FormField>
          <FormField label="Vehicle">
            <select className="form-control" value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
              <option value="">Select vehicle</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.licensePlate} ({v.type})</option>)}
            </select>
          </FormField>
          <FormField label="Driver">
            <select className="form-control" value={form.driverId} onChange={e => set('driverId', e.target.value)}>
              <option value="">Select driver</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </FormField>
          <FormField label="Estimated Arrival">
            <input className="form-control" type="date" value={form.estimatedArrival} onChange={e => set('estimatedArrival', e.target.value)} />
          </FormField>
          <FormField label="Origin *"><input className="form-control" value={form.origin} onChange={e => set('origin', e.target.value)} placeholder="City, Country" /></FormField>
          <FormField label="Destination *"><input className="form-control" value={form.destination} onChange={e => set('destination', e.target.value)} placeholder="City, Country" /></FormField>
        </div>
        <FormField label="Notes"><textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} placeholder="Shipment notes..." /></FormField>
      </Modal>

      {/* View Shipment Modal */}
      <Modal open={!!viewShipment} onClose={() => setViewShipment(null)} title={`Shipment: ${viewShipment?.trackingNumber}`} size="modal-lg"
        footer={<button className="btn btn-secondary" onClick={() => setViewShipment(null)}>Close</button>}>
        {viewShipment && (
          <div>
            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div><div className="form-label">Status</div><Badge status={viewShipment.status} /></div>
              <div><div className="form-label">Order</div><span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{viewShipment.orderNumber || '—'}</span></div>
              <div><div className="form-label">Driver</div>{viewShipment.driverName || '—'}</div>
              <div><div className="form-label">Vehicle</div><span style={{ fontFamily: 'monospace' }}>{viewShipment.vehiclePlate || '—'}</span></div>
              <div><div className="form-label">Origin</div>{viewShipment.origin}</div>
              <div><div className="form-label">Destination</div>{viewShipment.destination}</div>
              <div><div className="form-label">Dispatched</div>{viewShipment.dispatchDate ? new Date(viewShipment.dispatchDate).toLocaleString() : '—'}</div>
              <div><div className="form-label">Est. Arrival</div>{viewShipment.estimatedArrival ? new Date(viewShipment.estimatedArrival).toLocaleDateString() : '—'}</div>
            </div>
            <div className="form-label" style={{ marginBottom: 12 }}>Tracking Timeline</div>
            {viewShipment.trackingHistory?.length > 0 ? (
              <div className="timeline">
                {viewShipment.trackingHistory.map(th => (
                  <div key={th.id} className="timeline-item">
                    <div className={`timeline-dot ${dotClass(th.status)}`} />
                    <div className="timeline-time">{th.timestamp ? new Date(th.timestamp).toLocaleString() : ''}</div>
                    <div className="timeline-loc">{th.location} <Badge status={th.status} /></div>
                    <div className="timeline-desc">{th.description}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No tracking events yet.</p>
            )}
          </div>
        )}
      </Modal>

      {/* Add Tracking Modal */}
      <Modal open={!!trackingModal} onClose={() => setTrackingModal(null)} title={`Add Tracking — ${trackingModal?.trackingNumber}`}
        footer={<><button className="btn btn-secondary" onClick={() => setTrackingModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleAddTracking} disabled={saving}>{saving ? 'Saving...' : 'Add Event'}</button></>}>
        <div className="form-grid form-grid-2">
          <FormField label="Location *"><input className="form-control" value={trackForm.location} onChange={e => setTrackForm(f => ({ ...f, location: e.target.value }))} placeholder="City, Country" /></FormField>
          <FormField label="Status">
            <select className="form-control" value={trackForm.status} onChange={e => setTrackForm(f => ({ ...f, status: e.target.value }))}>
              {['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'EXCEPTION'].map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </FormField>
          <FormField label="Latitude"><input className="form-control" type="number" step="0.0001" value={trackForm.latitude} onChange={e => setTrackForm(f => ({ ...f, latitude: e.target.value }))} placeholder="e.g. 41.8781" /></FormField>
          <FormField label="Longitude"><input className="form-control" type="number" step="0.0001" value={trackForm.longitude} onChange={e => setTrackForm(f => ({ ...f, longitude: e.target.value }))} placeholder="e.g. -87.6298" /></FormField>
        </div>
        <FormField label="Description"><input className="form-control" value={trackForm.description} onChange={e => setTrackForm(f => ({ ...f, description: e.target.value }))} placeholder="Event description..." /></FormField>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Shipment" message="Permanently delete this shipment record?" loading={deleting} />
    </div>
  )
}
