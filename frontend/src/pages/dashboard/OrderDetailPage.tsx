import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { orderApi } from '@/lib/api'
import type { Order } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, formatDateTime, formatRupiah } from '@/lib/utils'
import Button from '@/components/ui/Button'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await orderApi.get(Number(id))).data.data as Order,
  })
  if (isLoading) return <PageSpinner />
  if (!data) return <div className="text-center text-slate-400 py-20">Order not found. <Link to="/dashboard/orders" className="text-brand-400">Go back</Link></div>
  const order = data
  const payment = order.latest_payment
  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/dashboard/orders" className="hover:text-white">Orders</Link>
        <span>/</span>
        <span className="text-white font-mono">{order.order_number}</span>
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Order Details</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="card p-6">
        <h2 className="font-semibold text-white mb-4">Items</h2>
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between py-3 border-b border-slate-800 last:border-0">
            <div>
              <p className="font-medium text-white">{item.product_name}</p>
              <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
            </div>
            <p className="font-semibold text-brand-400">{formatRupiah(item.price)}</p>
          </div>
        ))}
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-slate-400">Subtotal</span><span className="text-white">{formatRupiah(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-sm"><span className="text-slate-400">Discount</span><span className="text-green-400">-{formatRupiah(order.discount)}</span></div>}
          <div className="flex justify-between font-bold text-base border-t border-slate-800 pt-2">
            <span className="text-white">Total</span>
            <span className="text-brand-400">{formatRupiah(order.total)}</span>
          </div>
        </div>
      </div>
      {payment && (
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Payment</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Status</span><StatusBadge status={payment.status} /></div>
            {payment.expired_at && <div className="flex justify-between"><span className="text-slate-400">Expires</span><span className="text-white">{formatDateTime(payment.expired_at)}</span></div>}
          </div>
          {payment.payment_url && ['WAITING_PAYMENT', 'PENDING'].includes(order.status) && (
            <a href={payment.payment_url} target="_blank" rel="noopener noreferrer" className="mt-4 block">
              <Button fullWidth>Complete Payment</Button>
            </a>
          )}
        </div>
      )}
      {order.server && (
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Server</h2>
          <Link to={'/dashboard/servers/' + order.server.id}>
            <Button variant="secondary">View Server</Button>
          </Link>
        </div>
      )}
      <div className="text-center">
        <span className="text-xs text-slate-500">Created {formatDate(order.created_at)}</span>
      </div>
    </div>
  )
}