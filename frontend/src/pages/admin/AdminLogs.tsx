import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/lib/api'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDateTime } from '@/lib/utils'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function AdminLogs() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['admin','logs', page, search],
    queryFn: async () => (await adminApi.logs.activity({ page, action: search || undefined })).data,
  })
  const logs = data?.data ?? []
  const lastPage = data?.last_page ?? 1
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Activity Logs</h1><p className="text-slate-400 text-sm">Audit trail of all admin and system actions</p></div>
      <div className="w-72"><Input placeholder="Filter by action..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} /></div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {['Time','User','Action','Target','IP'].map(h => <th key={h} className="px-4 py-3 text-left table-header">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {logs.map((log: Record<string,unknown>) => (
                <tr key={log.id as number} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{formatDateTime(log.created_at as string)}</td>
                  <td className="px-4 py-3 text-slate-300 text-xs">{(log.user as Record<string,string>)?.email ?? 'System'}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-md bg-slate-800 text-xs font-mono text-brand-400">{log.action as string}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{log.target_type ? (log.target_type as string) + ' #' + log.target_id : '-'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs font-mono">{log.ip_address as string ?? '-'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No logs found.</td></tr>
              )}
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