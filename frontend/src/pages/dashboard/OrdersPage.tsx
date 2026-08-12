import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { orderApi } from '@/lib/api'
import type { Order } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, formatRupiah } from '@/lib/utils'
import Button from '@/components/ui/Button'

export default function OrdersPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({ queryKey: ['orders', page], queryFn: async () => (await orderApi.list(page)).data })
  const orders: Order[] = data?.data ?? []
  const lastPage = data?.last_page ?? 1
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Orders</h1><p className="text-slate-400 text-sm mt-1">Your order history</p></div>
      {orders.length === 0 ? (
        <div className="card p-16 text-center">
          <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-6">No orders yet.</p>
          <Link to="/pricing"><Button>Browse Plans</Button></Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Order', 'Product', 'Total', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-left table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-white text-xs">{order.order_number}</td>
                    <td className="px-4 py-3 text-slate-300">{order.items[0]?.product_name ?? '-'}</td>
                    <td className="px-4 py-3 font-semibold text-brand-400">{formatRupiah(order.total)}</td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 text-slate-400">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3">
                      {order.latest_payment?.payment_url && ['WAITING_PAYMENT', 'PENDING'].includes(order.status) ? (
                        <a href={order.latest_payment.payment_url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm">Pay Now</Button>
                        </a>
                      ) : order.server ? (
                        <Link to={'/dashboard/servers/' + order.server.id}><Button size="sm" variant="secondary">View Server</Button></Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {lastPage > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-800">
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="text-sm text-slate-400">Page {page} of {lastPage}</span>
              <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}