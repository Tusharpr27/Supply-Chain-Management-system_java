import { Eye, EyeOff, Truck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '../components/UI'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin123' })
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    role: 'ROLE_DRIVER',
  })
  const [showPw, setShowPw] = useState(false)
  const { login, register, loading, error, setError } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    const ok = mode === 'login'
      ? await login(loginForm.username, loginForm.password)
      : await register({
        fullName: registerForm.fullName,
        email: registerForm.email,
        phone: registerForm.phone,
        username: registerForm.username,
        password: registerForm.password,
        roles: [registerForm.role],
      })
    if (ok) navigate('/')
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setShowPw(false)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">
            <Truck size={28} color="#fff" />
          </div>
          <h1>Supply Chain</h1>
          <p>Logistics Tracking Management System</p>
        </div>

        {error && <Alert type="danger" style={{ marginBottom: 16 }}>{error}</Alert>}

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className="btn"
            onClick={() => switchMode('login')}
            style={{
              flex: 1,
              background: mode === 'login' ? 'var(--primary)' : '#eef2ff',
              color: mode === 'login' ? '#fff' : 'var(--primary)',
              border: '1px solid #c7d2fe',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => switchMode('register')}
            style={{
              flex: 1,
              background: mode === 'register' ? 'var(--primary)' : '#eef2ff',
              color: mode === 'register' ? '#fff' : 'var(--primary)',
              border: '1px solid #c7d2fe',
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" value={registerForm.fullName}
                  onChange={e => setRegisterForm(f => ({ ...f, fullName: e.target.value }))}
                  placeholder="Enter full name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" type="email" value={registerForm.email}
                  onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="Enter email" required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone (Optional)</label>
                <input className="form-control" value={registerForm.phone}
                  onChange={e => setRegisterForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="Enter phone number" />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-control" value={mode === 'login' ? loginForm.username : registerForm.username}
              onChange={e => {
                const value = e.target.value
                if (mode === 'login') {
                  setLoginForm(f => ({ ...f, username: value }))
                } else {
                  setRegisterForm(f => ({ ...f, username: value }))
                }
              }}
              placeholder="Enter username" required />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Password</label>
            <input className="form-control" type={showPw ? 'text' : 'password'} value={mode === 'login' ? loginForm.password : registerForm.password}
              onChange={e => {
                const value = e.target.value
                if (mode === 'login') {
                  setLoginForm(f => ({ ...f, password: value }))
                } else {
                  setRegisterForm(f => ({ ...f, password: value }))
                }
              }}
              placeholder="Enter password" required style={{ paddingRight: 40 }} />
            <button type="button" onClick={() => setShowPw(v => !v)}
              style={{ position: 'absolute', right: 10, top: 32, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Role</label>
              <select
                className="form-control"
                value={registerForm.role}
                onChange={e => setRegisterForm(f => ({ ...f, role: e.target.value }))}
                required
              >
                <option value="ROLE_MANAGER">Manager</option>
                <option value="ROLE_DRIVER">Driver</option>
              </select>
            </div>
          )}

          <button className="btn btn-primary w-full" type="submit" disabled={loading}
            style={{ marginTop: 8, padding: '11px' }}>
            {loading ? (mode === 'login' ? 'Signing in...' : 'Creating account...') : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        {mode === 'login' && (
          <div style={{ marginTop: 24, padding: 16, background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)' }}>Demo Credentials</div>
            {[['admin', 'admin123', 'Admin'], ['manager', 'manager123', 'Manager'], ['driver1', 'driver123', 'Driver']].map(([u, p, r]) => (
              <div key={u} onClick={() => setLoginForm({ username: u, password: p })}
                style={{ cursor: 'pointer', padding: '4px 6px', borderRadius: 4, marginBottom: 2, display: 'flex', gap: 8 }}
                onMouseOver={e => e.currentTarget.style.background = '#e2e8f0'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{u}</span>
                <span style={{ color: 'var(--text-muted)' }}>/ {p}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>{r}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
