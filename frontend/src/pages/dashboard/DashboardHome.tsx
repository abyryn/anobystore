import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Server, ShoppingCart, Bell, AlertTriangle } from 'lucide-react'
import { serverApi, orderApi, notificationApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { Server as ServerType, Order, Notification } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, timeUntil } from '@/lib/utils'
import Button from '@/components/ui/Button'

export default function DashboardHome() {
  const { user } = useAuthStore()
  const { data: sd, isLoading: ls } = useQuery({ queryKey: ['servers'], queryFn: async () => (await serverApi.list()).data })
  const { data: od } = useQuery({ queryKey: ['orders'], queryFn: async () => (await orderApi.list()).data })
  const { data: nd } = useQuery({ queryKey: ['notifications'], queryFn: async () => (await notificationApi.list()).data })
  const servers: ServerType[] = sd?.data ?? []
  const orders: Order[] = od?.data ?? []
  const notifs: Notification[] = nd?.data?.data ?? []
  const unread = nd?.unread_count ?? 0
  const active = servers.filter(s => s.status === 'ACTIVE')
  const expiring = servers.filter(s => s.expires_at && new Date(s.expires_at).getTime() - Date.now() < 7 * 86400000 && s.status === 'ACTIVE')
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name.split(' ')[0]}!</h1>
        <p className="text-slate-400 text-sm mt-1">Here is what is happening with your servers.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-400/10"><Server className="w-5 h-5 text-green-400" /></div>
          <div><p className="text-sm text-slate-400">Active Servers</p><p className="text-2xl font-bold text-white">{active.length}</p></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-400/10"><ShoppingCart className="w-5 h-5 text-blue-400" /></div>
          <div><p className="text-sm text-slate-400">Total Orders</p><p className="text-2xl font-bold text-white">{orders.length}</p></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-brand-400/10"><Bell className="w-5 h-5 text-brand-400" /></div>
          <div><p className="text-sm text-slate-400">Notifications</p><p className="text-2xl font-bold text-white">{unread}</p></div>
        </div>
      </div>
      {expiring.length > 0 && (
        <div className="rounded-xl bg-yellow-400/5 border border-yellow-400/20 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-400">Servers expiring soon</p>
            <ul className="mt-1 space-y-1">
              {expiring.map(s => (
                <li key={s.id} className="text-xs text-slate-400">
                  <Link to={'/dashboard/servers/' + s.id} className="text-yellow-400 hover:underline">{s.name}</Link>
                  {' - expires in '}{timeUntil(s.expires_at)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-white">Your Servers</h2>
          <Link to="/pricing" className="text-xs text-brand-400 hover:underline">+ New Server</Link>
        </div>
        {ls ? <PageSpinner /> : servers.length === 0 ? (
          <div className="card p-10 text-center">
            <Server className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 mb-4">No servers yet.</p>
            <Link to="/pricing"><Button>Browse Plans</Button></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {servers.slice(0, 3).map(sv => (
              <div key={sv.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={['w-2.5 h-2.5 rounded-full shrink-0', sv.status === 'ACTIVE' ? 'bg-green-400' : 'bg-slate-500'].join(' ')} />
                  <div>
                    <p className="font-semibold text-white">{sv.name}</p>
                    <p className="text-xs text-slate-400 font-mono">{sv.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={sv.status} />
                  {sv.product && <span className="text-xs text-slate-500">{sv.product.ram}GB</span>}
                  <Link to={'/dashboard/servers/' + sv.id}><Button size="sm" variant="secondary">Manage</Button></Link>
                </div>
              </div>
            ))}
            {servers.length > 3 && (
              <Link to="/dashboard/servers" className="text-sm text-brand-400 hover:underline block text-center">
                View all {servers.length} servers
              </Link>
            )}
          </div>
        )}
      </div>
      {notifs.length > 0 && (
        <div>
          <h2 className="font-semibold text-white mb-3">Notifications</h2>
          <div className="space-y-2">
            {notifs.slice(0, 5).map(n => (
              <div key={n.id} className={['card p-4 flex items-start gap-3', n.read_at ? '' : 'border-brand-500/20'].join(' ')}>
                <div className={['w-2 h-2 rounded-full mt-1.5 shrink-0', n.read_at ? 'bg-slate-600' : 'bg-brand-400'].join(' ')} />
                <div>
                  <p className="text-sm font-medium text-slate-200">{n.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}