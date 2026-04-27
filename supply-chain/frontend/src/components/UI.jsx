import React from 'react'
import { X, AlertCircle } from 'lucide-react'

export function Modal({ open, onClose, title, children, footer, size = '' }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-secondary btn-icon btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

export function Spinner() {
  return <div className="spinner-wrap"><div className="spinner" /></div>
}

export function Alert({ type = 'danger', children }) {
  return <div className={`alert alert-${type}`}><AlertCircle size={16} />{children}</div>
}

export function Badge({ status }) {
  const map = {
    PENDING: 'secondary', PROCESSING: 'info', SHIPPED: 'warning', DELIVERED: 'success',
    CANCELLED: 'danger', AVAILABLE: 'success', IN_USE: 'warning', MAINTENANCE: 'danger',
    ON_TRIP: 'warning', OFF_DUTY: 'secondary', PREPARING: 'info', IN_TRANSIT: 'warning',
    RETURNED: 'danger', PICKED_UP: 'info', LOW: 'danger', ACTIVE: 'success', INACTIVE: 'secondary',
    TRUCK: 'primary', VAN: 'info', MOTORCYCLE: 'secondary',
  }
  return <span className={`badge badge-${map[status] || 'secondary'}`}>{status?.replace('_', ' ')}</span>
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, loading }) {
  if (!open) return null
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <h2 className="modal-title">{title || 'Confirm'}</h2>
          <button className="btn btn-secondary btn-icon btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-muted)' }}>{message || 'Are you sure?'}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, message }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={48} />}
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}

export function FormField({ label, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {children}
    </div>
  )
}
