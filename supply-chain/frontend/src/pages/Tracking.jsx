import React, { useState } from 'react'
import { Search, MapPin, Truck, Package, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import { shipmentService } from '../services/api'
import { Badge, Spinner } from '../components/UI'

const statusSteps = ['PREPARING', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED']

function StepBar({ currentStatus }) {
  const idx = statusSteps.indexOf(currentStatus)
  const effectiveIdx = currentStatus === 'RETURNED' ? -1 : idx
  return (
    <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0', position: 'relative' }}>
      {statusSteps.map((step, i) => {
        const done = effectiveIdx > i
        const active = effectiveIdx === i
        const icons = [Package, Truck, MapPin, CheckCircle]
        const Icon = icons[i]
        return (
          <React.Fragment key={step}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative', zIndex: 1 }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: done ? 'var(--success)' : active ? 'var(--primary)' : 'var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: active ? '0 0 0 4px rgba(37,99,235,0.2)' : 'none',
                transition: 'all .3s'
              }}>
                <Icon size={20} color={done || active ? '#fff' : 'var(--text-muted)'} />
              </div>
              <div style={{ marginTop: 8, fontSize: 11, fontWeight: 600, color: done || active ? 'var(--text)' : 'var(--text-muted)', textAlign: 'center' }}>
                {step.replace(/_/g, ' ')}
              </div>
            </div>
            {i < statusSteps.length - 1 && (
              <div style={{ height: 3, flex: 1, background: done ? 'var(--success)' : 'var(--border)', borderRadius: 2, margin: '0 -2px', marginBottom: 24, zIndex: 0 }} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export default function Tracking() {
  const [query, setQuery] = useState('')
  const [shipment, setShipment] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true); setError(''); setShipment(null); setSearched(true)
    try {
      const data = await shipmentService.track(query.trim())
      setShipment(data)
    } catch {
      setError('No shipment found with that tracking number.')
    } finally { setLoading(false) }
  }

  const dotClass = (status) => {
    if (status === 'DELIVERED') return 'delivered'
    if (['IN_TRANSIT', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(status)) return 'in-transit'
    return ''
  }

  return (
    <div className="content" style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Shipment Tracking</h1>
          <p className="page-subtitle">Track any shipment by its tracking number</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-body">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-control"
                style={{ paddingLeft: 44, fontSize: 15, height: 48 }}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Enter tracking number (e.g. TRK-2024-0001)"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ height: 48, padding: '0 28px', fontSize: 14 }}>
              {loading ? 'Searching...' : 'Track'}
            </button>
          </form>
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
            Try: <span style={{ fontFamily: 'monospace', cursor: 'pointer', color: 'var(--primary)' }} onClick={() => setQuery('TRK-2024-0001')}>TRK-2024-0001</span> or <span style={{ fontFamily: 'monospace', cursor: 'pointer', color: 'var(--primary)' }} onClick={() => setQuery('TRK-2024-0002')}>TRK-2024-0002</span>
          </div>
        </div>
      </div>

      {loading && <Spinner />}

      {!loading && searched && error && (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 48 }}>
            <AlertTriangle size={48} color="var(--warning)" style={{ marginBottom: 12 }} />
            <h3 style={{ marginBottom: 6 }}>Shipment Not Found</h3>
            <p style={{ color: 'var(--text-muted)' }}>{error}</p>
          </div>
        </div>
      )}

      {!loading && shipment && (
        <div>
          {/* Summary Card */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Tracking Number</div>
                <h2 style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 800 }}>{shipment.trackingNumber}</h2>
              </div>
              <Badge status={shipment.status} />
            </div>
            <div className="card-body">
              <StepBar currentStatus={shipment.status} />

              <div className="grid-2" style={{ gap: 16, marginTop: 8 }}>
                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>FROM</div>
                  <div style={{ fontWeight: 700 }}>{shipment.origin || '—'}</div>
                </div>
                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>TO</div>
                  <div style={{ fontWeight: 700 }}>{shipment.destination || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>DRIVER</div>
                  <div>{shipment.driverName || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>VEHICLE</div>
                  <div style={{ fontFamily: 'monospace' }}>{shipment.vehiclePlate || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>DISPATCHED</div>
                  <div>{shipment.dispatchDate ? new Date(shipment.dispatchDate).toLocaleString() : '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>
                    {shipment.actualArrival ? 'DELIVERED ON' : 'ESTIMATED ARRIVAL'}
                  </div>
                  <div>{(shipment.actualArrival || shipment.estimatedArrival) ? new Date(shipment.actualArrival || shipment.estimatedArrival).toLocaleDateString() : '—'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Tracking Events</h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{shipment.trackingHistory?.length || 0} events</span>
            </div>
            <div className="card-body">
              {shipment.trackingHistory?.length > 0 ? (
                <div className="timeline">
                  {shipment.trackingHistory.map((th, i) => (
                    <div key={th.id} className="timeline-item">
                      <div className={`timeline-dot ${dotClass(th.status)}`} />
                      <div className="flex justify-between items-center">
                        <div className="timeline-loc">{th.location}</div>
                        <Badge status={th.status} />
                      </div>
                      <div className="timeline-time" style={{ marginTop: 2 }}>
                        {th.timestamp ? new Date(th.timestamp).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : ''}
                        {th.latitude && th.longitude && (
                          <span style={{ marginLeft: 10, color: 'var(--primary)' }}>
                            📍 {th.latitude.toFixed(4)}, {th.longitude.toFixed(4)}
                          </span>
                        )}
                      </div>
                      <div className="timeline-desc">{th.description}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  <Clock size={32} style={{ marginBottom: 8 }} />
                  <p>No tracking events recorded yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!loading && !searched && (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <Truck size={64} style={{ marginBottom: 16, opacity: 0.3 }} />
          <h3 style={{ marginBottom: 6, color: 'var(--text)' }}>Track Your Shipment</h3>
          <p>Enter a tracking number above to see real-time status and location updates.</p>
        </div>
      )}
    </div>
  )
}
