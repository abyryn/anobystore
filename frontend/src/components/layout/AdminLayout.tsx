import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingCart, Users,
  Server, Settings, FileText, Menu, X, Zap, LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { authApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { ToastProvider } from '@/components/ui/Toast'

const navItems = [
  { to: '/admin',           label: 'Dashboard',  icon: LayoutDashboard, end: true },
  { to: '/admin/products',  label: 'Products',   icon: Package },
  { to: '/admin/orders',    label: 'Orders',     icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers',  icon: Users },
  { to: '/admin/servers',   label: 'Servers',    icon: Server },
  { to: '/admin/settings',  label: 'Settings',   icon: Settings },
  { to: '/admin/logs',      label: 'Logs',       icon: FileText },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await authApi.logout() } catch { /* ignore */ }
    clearAuth()
    navigate('/')
  }

  const SidebarContent = () => (
    <aside className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-6 h-16 border-b border-slate-800 shrink-0">
        <Link to="/admin" className="flex items-center gap-2 font-bold">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-brand-500 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="gradient-text text-sm block">MCHosting</span>
            <span className="text-[10px] text-purple-400 block -mt-0.5">Admin Panel</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5" aria-label="Admin navigation">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )
            }
            onClick={() => setSidebarOpen(false)}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 space-y-1 shrink-0">
        <Link
          to="/dashboard"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LayoutDashboard className="w-4 h-4" /> Customer View
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
        <div className="mt-3 px-3 py-3 rounded-xl bg-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-sm font-bold text-white shrink-0">
            {user?.name[0].toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-slate-100 truncate">{user?.name}</p>
            <p className="text-xs text-purple-400">Administrator</p>
          </div>
        </div>
      </div>
    </aside>
  )

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-slate-950">
        <div className="hidden lg:flex w-64 shrink-0 border-r border-slate-800 flex-col">
          <SidebarContent />
        </div>

        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
            <div className="relative w-64 bg-slate-950 border-r border-slate-800">
              <SidebarContent />
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 lg:px-6 shrink-0">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm font-semibold text-slate-300 hidden lg:block">Admin Panel</h1>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse-slow" />
              System Online
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
