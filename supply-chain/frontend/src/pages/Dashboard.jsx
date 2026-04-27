import { AlertTriangle, CheckCircle, Clock, Package, ShoppingCart, Truck, Users, Warehouse } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Spinner } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import { dashboardService, notificationService, orderService, shipmentService } from '../services/api'
import { formatCurrency } from '../utils/currency'

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#0891b2', '#7c3aed']

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [shipments, setShipments] = useState([])
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [markingReadId, setMarkingReadId] = useState(null)
  const [loading, setLoading] = useState(true)

  const isManager = user?.roles?.includes('ROLE_MANAGER')

  const loadManagerNotifications = async () => {
    if (!isManager || !user?.username) return
    const [items, count] = await Promise.all([
      notificationService.getManagerNotifications(user.username, false),
      notificationService.getUnreadCount(user.username),
    ])
    setNotifications(items.slice(0, 8))
    setUnreadCount(count)
  }

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      orderService.getAll(),
      shipmentService.getAll()
    ]).then(([s, o, sh]) => {
      setStats(s); setOrders(o.slice(0, 5)); setShipments(sh.slice(0, 5))
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadManagerNotifications().catch(() => { })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isManager, user?.username])

  const handleMarkAsRead = async (id) => {
    if (!id) return
    setMarkingReadId(id)
    try {
      await notificationService.markRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } finally {
      setMarkingReadId(null)
    }
  }

  if (loading) return <div className="content"><Spinner /></div>

  const orderStatusData = [
    { name: 'Pending', value: orders.filter(o => o.status === 'PENDING').length || 2 },
    { name: 'Processing', value: orders.filter(o => o.status === 'PROCESSING').length || 1 },
    { name: 'Shipped', value: orders.filter(o => o.status === 'SHIPPED').length || 1 },
    { name: 'Delivered', value: orders.filter(o => o.status === 'DELIVERED').length || 3 },
  ]

  const statCards = [
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingCart, color: '#2563eb', bg: '#eff6ff', sub: `${stats?.pendingOrders || 0} pending` },
    { label: 'Active Shipments', value: stats?.activeShipments || 0, icon: Truck, color: '#d97706', bg: '#fffbeb', sub: `${stats?.deliveredShipments || 0} delivered` },
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: Package, color: '#7c3aed', bg: '#f5f3ff', sub: `${stats?.lowStockItems || 0} low stock` },
    { label: 'Suppliers', value: stats?.totalSuppliers || 0, icon: Users, color: '#0891b2', bg: '#ecfeff', sub: 'Active suppliers' },
    { label: 'Warehouses', value: stats?.totalWarehouses || 0, icon: Warehouse, color: '#16a34a', bg: '#f0fdf4', sub: 'Storage locations' },
    { label: 'Low Stock Alerts', value: stats?.lowStockItems || 0, icon: AlertTriangle, color: '#dc2626', bg: '#fef2f2', sub: 'Need reorder' },
    { label: 'Available Vehicles', value: stats?.availableVehicles || 0, icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4', sub: `${stats?.availableDrivers || 0} available drivers` },
    { label: 'Pending Orders', value: stats?.pendingOrders || 0, icon: Clock, color: '#d97706', bg: '#fffbeb', sub: 'Awaiting action' },
  ]

  return (
    <div className="content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Supply Chain & Logistics Overview</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isManager && (
            <span className={`badge ${unreadCount > 0 ? 'badge-danger' : 'badge-success'}`}>
              Alerts: {unreadCount} unread
            </span>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map(card => (
          <div key={card.label} className="stat-card">
            <div className="stat-card-header">
              <span className="stat-label">{card.label}</span>
              <div className="stat-icon" style={{ background: card.bg }}>
                <card.icon size={18} color={card.color} />
              </div>
            </div>
            <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
            <div className="stat-sub">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Order Status Distribution</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={orderStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {orderStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">Fleet & Resources</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[
                { name: 'Vehicles', Available: stats?.availableVehicles || 0, InUse: (3 - (stats?.availableVehicles || 0)) },
                { name: 'Drivers', Available: stats?.availableDrivers || 0, InUse: (3 - (stats?.availableDrivers || 0)) },
                { name: 'Warehouses', Available: stats?.totalWarehouses || 0, InUse: 0 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Available" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="InUse" fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Orders</h3>
          </div>
          <div className="table-container">
            <table>
              <thead><tr><th>Order #</th><th>Supplier</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>{o.orderNumber}</span></td>
                    <td>{o.supplierName || '—'}</td>
                    <td><strong>{formatCurrency(o.totalAmount)}</strong></td>
                    <td><Badge status={o.status} /></td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No orders yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">Recent Shipments</h3></div>
          <div className="table-container">
            <table>
              <thead><tr><th>Tracking #</th><th>Route</th><th>Driver</th><th>Status</th></tr></thead>
              <tbody>
                {shipments.map(s => (
                  <tr key={s.id}>
                    <td><span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>{s.trackingNumber}</span></td>
                    <td style={{ fontSize: 12 }}>{s.origin?.split(',')[0]} → {s.destination?.split(',')[0]}</td>
                    <td>{s.driverName || '—'}</td>
                    <td><Badge status={s.status} /></td>
                  </tr>
                ))}
                {shipments.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No shipments yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isManager && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 className="card-title">Manager Low Inventory Alerts</h3>
            <span className={`badge ${unreadCount > 0 ? 'badge-warning' : 'badge-success'}`}>
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </span>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Product</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map(n => (
                  <tr key={n.id} className={!n.read ? 'low-stock-row' : ''}>
                    <td style={{ fontSize: 12 }}>{n.createdAt ? new Date(n.createdAt).toLocaleString() : '—'}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{n.productName || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.productSku || '—'}</div>
                    </td>
                    <td style={{ maxWidth: 520 }}>{n.message}</td>
                    <td>
                      <span className={`badge ${n.read ? 'badge-secondary' : 'badge-danger'}`}>
                        {n.read ? 'Read' : 'Unread'}
                      </span>
                    </td>
                    <td>
                      {!n.read ? (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleMarkAsRead(n.id)}
                          disabled={markingReadId === n.id}
                        >
                          {markingReadId === n.id ? 'Saving...' : 'Mark Read'}
                        </button>
                      ) : (
                        <span className="text-muted text-sm">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
                {notifications.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
                      No manager notifications yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
