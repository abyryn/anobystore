import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/lib/api'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate } from '@/lib/utils'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function AdminCustomers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['admin','customers', page, search],
    queryFn: async () => (await adminApi.customers.list({ page, search: search || undefined })).data,
  })
  const customers = data?.data ?? []
  const lastPage = data?.last_page ?? 1
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Customers</h1><p className="text-slate-400 text-sm">{data?.total ?? 0} total</p></div>
      <div className="w-72"><Input placeholder="Search name, email, username..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} /></div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-800">{['Name','Email','Username','Orders','Servers','Joined'].map(h=><th key={h} className="px-4 py-3 text-left table-header">{h}</th>)}</tr></thead>
            <tbody>
              {customers.map((c: Record<string,unknown>) => (
                <tr key={c.id as number} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-4 py-3 font-medium text-white">{c.name as string}</td>
                  <td className="px-4 py-3 text-slate-300 text-xs">{c.email as string}</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{c.username as string}</td>
                  <td className="px-4 py-3 text-slate-300 text-center">{c.orders_count as number}</td>
                  <td className="px-4 py-3 text-slate-300 text-center">{c.servers_count as number}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(c.created_at as string)}</td>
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