import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Warehouse, Users, ShoppingCart,
  Truck, User, MapPin, BarChart3, LogOut, BoxIcon
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Overview', items: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { label: 'Supply Chain', items: [
    { to: '/suppliers', icon: Users, label: 'Suppliers' },
    { to: '/warehouses', icon: Warehouse, label: 'Warehouses' },
    { to: '/products', icon: BoxIcon, label: 'Products' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
  ]},
  { label: 'Operations', items: [
    { to: '/orders', icon: ShoppingCart, label: 'Orders' },
    { to: '/shipments', icon: Truck, label: 'Shipments' },
    { to: '/tracking', icon: MapPin, label: 'Tracking' },
  ]},
  { label: 'Fleet', items: [
    { to: '/vehicles', icon: Truck, label: 'Vehicles' },
    { to: '/drivers', icon: User, label: 'Drivers' },
  ]},
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Truck size={20} color="#fff" />
          </div>
          <div>
            <h1>Supply Chain</h1>
            <span>Logistics Tracker</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(section => (
            <div key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={17} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ padding: '8px 10px', marginBottom: 6 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{user?.fullName}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{user?.roles?.[0]?.replace('ROLE_', '')}</div>
          </div>
          <button className="nav-item w-full" onClick={handleLogout} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        {children}
      </main>
    </div>
  )
}
