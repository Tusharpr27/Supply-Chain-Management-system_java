import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  const url = config.url || ''
  const isAuthRequest = url.startsWith('/auth/login') || url.startsWith('/auth/register')
  if (token && !isAuthRequest) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authService = {
  login: (data) => api.post('/auth/login', data).then(r => r.data),
  register: (data) => api.post('/auth/register', data).then(r => r.data),
}

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats').then(r => r.data),
}

export const supplierService = {
  getAll: () => api.get('/suppliers').then(r => r.data),
  getById: (id) => api.get(`/suppliers/${id}`).then(r => r.data),
  create: (data) => api.post('/suppliers', data).then(r => r.data),
  update: (id, data) => api.put(`/suppliers/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/suppliers/${id}`),
}

export const warehouseService = {
  getAll: () => api.get('/warehouses').then(r => r.data),
  getById: (id) => api.get(`/warehouses/${id}`).then(r => r.data),
  create: (data) => api.post('/warehouses', data).then(r => r.data),
  update: (id, data) => api.put(`/warehouses/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/warehouses/${id}`),
}

export const productService = {
  getAll: () => api.get('/products').then(r => r.data),
  getById: (id) => api.get(`/products/${id}`).then(r => r.data),
  create: (data) => api.post('/products', data).then(r => r.data),
  update: (id, data) => api.put(`/products/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/products/${id}`),
}

export const inventoryService = {
  getAll: () => api.get('/inventory').then(r => r.data),
  getLowStock: () => api.get('/inventory/low-stock').then(r => r.data),
  create: (data) => api.post('/inventory', data).then(r => r.data),
  update: (id, data) => api.put(`/inventory/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/inventory/${id}`),
}

export const orderService = {
  getAll: () => api.get('/orders').then(r => r.data),
  getById: (id) => api.get(`/orders/${id}`).then(r => r.data),
  create: (data) => api.post('/orders', data).then(r => r.data),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }).then(r => r.data),
  delete: (id) => api.delete(`/orders/${id}`),
}

export const vehicleService = {
  getAll: () => api.get('/vehicles').then(r => r.data),
  getById: (id) => api.get(`/vehicles/${id}`).then(r => r.data),
  create: (data) => api.post('/vehicles', data).then(r => r.data),
  update: (id, data) => api.put(`/vehicles/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/vehicles/${id}`),
}

export const driverService = {
  getAll: () => api.get('/drivers').then(r => r.data),
  getById: (id) => api.get(`/drivers/${id}`).then(r => r.data),
  create: (data) => api.post('/drivers', data).then(r => r.data),
  update: (id, data) => api.put(`/drivers/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/drivers/${id}`),
}

export const shipmentService = {
  getAll: () => api.get('/shipments').then(r => r.data),
  getById: (id) => api.get(`/shipments/${id}`).then(r => r.data),
  track: (trackingNumber) => api.get(`/shipments/track/${trackingNumber}`).then(r => r.data),
  create: (data) => api.post('/shipments', data).then(r => r.data),
  updateStatus: (id, status) => api.patch(`/shipments/${id}/status`, { status }).then(r => r.data),
  addTracking: (id, data) => api.post(`/shipments/${id}/tracking`, data).then(r => r.data),
  delete: (id) => api.delete(`/shipments/${id}`),
}

export const notificationService = {
  getManagerNotifications: (username, unreadOnly = false) => api.get(`/notifications/managers/${username}`, { params: { unreadOnly } }).then(r => r.data),
  getUnreadCount: (username) => api.get(`/notifications/managers/${username}/unread-count`).then(r => r.data?.count || 0),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
}

export default api
