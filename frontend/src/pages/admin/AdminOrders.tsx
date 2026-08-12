import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, XCircle, Eye } from 'lucide-react'
import { adminApi } from '@/lib/api'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, formatRupiah } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

export default function AdminOrders() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const toast = useToast()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin','orders', page, search, status],
    queryFn: async () => (await adminApi.orders.list({ page, search: search || undefined, status: status || undefined })).data,
  })
  const orders = data?.data ?? []
  const lastPage = data?.last_page ?? 1
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin','orders'] })
  const retryMut = useMutation({ mutationFn: (id: number) => adminApi.orders.retryProvisioning(id), onSuccess: () => { toast.success('Provisioning job dispatched'); invalidate() }, onError: () => toast.error('Failed to retry') })
  const cancelMut = useMutation({ mutationFn: (id: number) => adminApi.orders.cancel(id), onSuccess: () => { toast.success('Order cancelled'); invalidate() }, onError: () => toast.error('Failed to cancel') })
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Orders</h1></div>
      <div className="flex flex-wrap gap-3">
        <div className="w-64"><Input placeholder="Search order or email..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="input w-auto">
          <option value="">All Statuses</option>
          {['PENDING','WAITING_PAYMENT','PAID','PROCESSING','PROVISIONING','ACTIVE','FAILED','CANCELLED','EXPIRED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-800">{['Order','Customer','Product','Total','Status','Provisioning','Date','Actions'].map(h=><th key={h} className="px-3 py-3 text-left table-header">{h}</th>)}</tr></thead>
            <tbody>
              {orders.map((o: Record<string,unknown>) => (
                <tr key={o.id as number} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-3 py-3 font-mono text-white text-xs">{o.order_number as string}</td>
                  <td className="px-3 py-3 text-slate-300 text-xs">{(o.user as Record<string,string>)?.email}</td>
                  <td className="px-3 py-3 text-slate-300 text-xs">{(o.items as Array<Record<string,string>>)?.[0]?.product_name}</td>
                  <td className="px-3 py-3 text-brand-400">{formatRupiah(o.total as number)}</td>
                  <td className="px-3 py-3"><StatusBadge status={o.status as string} /></td>
                  <td className="px-3 py-3"><StatusBadge status={(o.server as Record<string,string>)?.provisioning_status ?? 'N/A'} /></td>
                  <td className="px-3 py-3 text-slate-400 text-xs">{formatDate(o.created_at as string)}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      {['PAID','PROCESSING','PROVISIONING'].includes(o.status as string) && (
                        <button onClick={() => retryMut.mutate(o.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-green-400" title="Retry provisioning"><RefreshCw className="w-3.5 h-3.5"/></button>
                      )}
                      {['PENDING','WAITING_PAYMENT'].includes(o.status as string) && (
                        <button onClick={() => cancelMut.mutate(o.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-red-400" title="Cancel"><XCircle className="w-3.5 h-3.5"/></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {lastPage > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-800">
            <Button size="sm" variant="secondary" disabled={page<=1} onClick={() => setPage(p=>p-1)}>Previous</Button>
            <span className="text-sm text-slate-400">Page {page} of {lastPage}</span>
            <Button size="sm" variant="secondary" disabled={page>=lastPage} onClick={() => setPage(p=>p+1)}>Next</Button>
          </div>
        )}
      </div>
    </div>
  )
}