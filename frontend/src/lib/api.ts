import axios, { type AxiosResponse } from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Attach Bearer token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Global 401 handler — clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
      // Only redirect if not already on an auth page
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Typed helpers ────────────────────────────────────────────────────────────

export const unwrap = <T>(res: AxiosResponse<{ data: T }>): T => res.data.data

// Auth
export const authApi = {
  register: (data: { name: string; email: string; username: string; password: string; password_confirmation: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: { token: string; email: string; password: string; password_confirmation: string }) =>
    api.post('/auth/reset-password', data),
}

// Products
export const productApi = {
  list: () => api.get('/products'),
  get: (slug: string) => api.get(`/products/${slug}`),
}

// Orders
export const orderApi = {
  list: (page = 1) => api.get('/orders', { params: { page } }),
  get: (id: number) => api.get(`/orders/${id}`),
  create: (data: {
    product_id: number
    server_name: string
    minecraft_version: string
    software: string
  }) => api.post('/orders', data),
  createPayment: (orderId: number) => api.post(`/orders/${orderId}/payment`),
}

// Servers
export const serverApi = {
  list: (page = 1) => api.get('/servers', { params: { page } }),
  get: (id: number) => api.get(`/servers/${id}`),
  renew: (id: number) => api.post(`/servers/${id}/renew`),
}

// Notifications
export const notificationApi = {
  list: (page = 1) => api.get('/notifications', { params: { page } }),
  markRead: (id: number) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
}

// Admin
export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),

  products: {
    list: (page = 1) => api.get('/admin/products', { params: { page } }),
    create: (data: Record<string, unknown>) => api.post('/admin/products', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/admin/products/${id}`, data),
    delete: (id: number) => api.delete(`/admin/products/${id}`),
    toggle: (id: number) => api.patch(`/admin/products/${id}/toggle`),
  },

  orders: {
    list: (params?: { page?: number; status?: string; search?: string }) =>
      api.get('/admin/orders', { params }),
    get: (id: number) => api.get(`/admin/orders/${id}`),
    retryProvisioning: (id: number) => api.post(`/admin/orders/${id}/retry-provisioning`),
    cancel: (id: number) => api.post(`/admin/orders/${id}/cancel`),
  },

  customers: {
    list: (params?: { page?: number; search?: string }) =>
      api.get('/admin/customers', { params }),
    get: (id: number) => api.get(`/admin/customers/${id}`),
  },

  servers: {
    list: (params?: { page?: number; status?: string; search?: string }) =>
      api.get('/admin/servers', { params }),
    get: (id: number) => api.get(`/admin/servers/${id}`),
    suspend: (id: number) => api.post(`/admin/servers/${id}/suspend`),
    unsuspend: (id: number) => api.post(`/admin/servers/${id}/unsuspend`),
    delete: (id: number) => api.delete(`/admin/servers/${id}`, { data: { confirm: true } }),
    reprovision: (id: number) => api.post(`/admin/servers/${id}/reprovision`),
  },

  settings: {
    getPterodactyl: () => api.get('/admin/settings/pterodactyl'),
    savePterodactyl: (data: Record<string, unknown>) => api.post('/admin/settings/pterodactyl', data),
    testPterodactyl: () => api.post('/admin/settings/pterodactyl/test'),
    getPayment: () => api.get('/admin/settings/payment'),
    savePayment: (data: Record<string, unknown>) => api.post('/admin/settings/payment', data),
  },

  logs: {
    activity: (params?: { page?: number; action?: string }) =>
      api.get('/admin/logs/activity', { params }),
  },
}
