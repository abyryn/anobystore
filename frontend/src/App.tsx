import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

// Public pages
import HomePage from '@/pages/public/HomePage'
import PricingPage from '@/pages/public/PricingPage'
import ProductDetailPage from '@/pages/public/ProductDetailPage'
import AboutPage from '@/pages/public/AboutPage'

// Auth pages
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'

// Checkout
import CheckoutPage from '@/pages/checkout/CheckoutPage'
import PaymentPage from '@/pages/checkout/PaymentPage'

// Customer dashboard
import DashboardLayout from '@/components/layout/DashboardLayout'
import DashboardHome from '@/pages/dashboard/DashboardHome'
import ServersPage from '@/pages/dashboard/ServersPage'
import ServerDetailPage from '@/pages/dashboard/ServerDetailPage'
import OrdersPage from '@/pages/dashboard/OrdersPage'
import OrderDetailPage from '@/pages/dashboard/OrderDetailPage'

// Admin
import AdminLayout from '@/components/layout/AdminLayout'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminProducts from '@/pages/admin/AdminProducts'
import AdminOrders from '@/pages/admin/AdminOrders'
import AdminCustomers from '@/pages/admin/AdminCustomers'
import AdminServers from '@/pages/admin/AdminServers'
import AdminSettings from '@/pages/admin/AdminSettings'
import AdminLogs from '@/pages/admin/AdminLogs'

// Layout
import PublicLayout from '@/components/layout/PublicLayout'
import NotFoundPage from '@/pages/NotFoundPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!user?.is_admin) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      {/* ── Public ─────────────────────────────────────────── */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/hosting/minecraft/:slug" element={<ProductDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>

      {/* ── Auth ───────────────────────────────────────────── */}
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />
      <Route path="/reset-password" element={<GuestOnly><ResetPasswordPage /></GuestOnly>} />

      {/* ── Checkout ───────────────────────────────────────── */}
      <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
      <Route path="/checkout/payment/:orderId" element={<RequireAuth><PaymentPage /></RequireAuth>} />

      {/* ── Customer Dashboard ─────────────────────────────── */}
      <Route path="/dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
        <Route index element={<DashboardHome />} />
        <Route path="servers" element={<ServersPage />} />
        <Route path="servers/:id" element={<ServerDetailPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
      </Route>

      {/* ── Admin ──────────────────────────────────────────── */}
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="servers" element={<AdminServers />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="logs" element={<AdminLogs />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
