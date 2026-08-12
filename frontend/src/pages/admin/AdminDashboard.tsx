import { useQuery } from '@tanstack/react-query'
import { Users, ShoppingCart, DollarSign, Server, AlertCircle, Clock } from 'lucide-react'
import { adminApi } from '@/lib/api'
import type { AdminStats, ChartDataPoint } from '@/types'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatRupiah } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => (await adminApi.dashboard()).data,
  })
  if (isLoading) return <PageSpinner />
  const stats: AdminStats = data?.stats ?? {}
  const revenueChart: ChartDataPoint[] = data?.revenue_chart ?? []
  const ordersChart: ChartDataPoint[] = data?.orders_chart ?? []
  const statCards = [
    { label: 'Total Revenue',       value: formatRupiah(stats.total_revenue ?? 0),    icon: DollarSign, color: 'green'  },
    { label: 'Total Orders',        value: stats.total_orders ?? 0,                    icon: ShoppingCart, color: 'blue' },
    { label: 'Total Customers',     value: stats.total_customers ?? 0,                 icon: Users, color: 'purple'      },
    { label: 'Active Servers',      value: stats.active_servers ?? 0,                  icon: Server, color: 'green'      },
    { label: 'Pending Payments',    value: stats.pending_payments ?? 0,                icon: Clock, color: 'orange'      },
    { label: 'Failed Provisioning', value: stats.failed_provisioning ?? 0,             icon: AlertCircle, color: 'red'   },
  ]
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Dashboard</h1><p className="text-slate-400 text-sm mt-1">System overview</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => {
          const colors: Record<string, string> = { green: 'text-green-400 bg-green-400/10', blue: 'text-blue-400 bg-blue-400/10', purple: 'text-purple-400 bg-purple-400/10', orange: 'text-orange-400 bg-orange-400/10', red: 'text-red-400 bg-red-400/10' }
          return (
            <div key={label} className="card p-5 flex items-center gap-4">
              <div className={['p-3 rounded-xl', colors[color]].join(' ')}><Icon className="w-5 h-5" /></div>
              <div><p className="text-xs text-slate-400">{label}</p><p className="text-xl font-bold text-white">{value}</p></div>
            </div>
          )
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Revenue (last 12 months)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => 'Rp' + (v/1000).toFixed(0) + 'k'} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} labelStyle={{ color: '#e2e8f0' }} formatter={(v: number) => [formatRupiah(v), 'Revenue']} />
              <Bar dataKey="revenue" fill="#7c3aed" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Orders (last 12 months)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ordersChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} labelStyle={{ color: '#e2e8f0' }} />
              <Bar dataKey="total" fill="#2563eb" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}