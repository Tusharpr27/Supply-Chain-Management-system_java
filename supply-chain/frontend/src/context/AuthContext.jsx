import { createContext, useContext, useState } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext(null)

const BACKEND_UNREACHABLE_MESSAGE = 'Cannot reach backend. Make sure backend is running on port 8080.'

const getErrorText = (data) => {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data === 'object') {
    return [data.message, data.error, data.details].filter(Boolean).join(' ')
  }
  return String(data)
}

const isBackendUnreachable = (error) => {
  if (!error?.response) return true
  if (error.code === 'ECONNABORTED') return true

  const errorText = `${error.message || ''} ${getErrorText(error.response?.data)}`.toLowerCase()
  return error.response.status === 500 && (
    errorText.includes('econnrefused') ||
    errorText.includes('proxy error') ||
    errorText.includes('socket hang up')
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (username, password) => {
    setLoading(true)
    setError('')
    try {
      const data = await authService.login({ username: username.trim(), password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data))
      setUser(data)
      return true
    } catch (e) {
      if (isBackendUnreachable(e)) {
        setError(BACKEND_UNREACHABLE_MESSAGE)
      } else if (e.response.status === 401) {
        setError(e.response?.data?.message || 'Invalid credentials')
      } else {
        setError(e.response?.data?.message || `Login failed (HTTP ${e.response.status})`)
      }
      return false
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const data = await authService.register({
        username: payload.username?.trim(),
        password: payload.password,
        fullName: payload.fullName?.trim(),
        email: payload.email?.trim(),
        phone: payload.phone?.trim() || null,
        roles: Array.isArray(payload.roles) ? payload.roles : [],
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data))
      setUser(data)
      return true
    } catch (e) {
      if (isBackendUnreachable(e)) {
        setError(BACKEND_UNREACHABLE_MESSAGE)
      } else {
        setError(e.response?.data?.message || `Registration failed (HTTP ${e.response.status})`)
      }
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, error, setError }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
