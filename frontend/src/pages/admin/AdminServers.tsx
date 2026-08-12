import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PauseCircle, PlayCircle, Trash2, RefreshCw, ExternalLink } from 'lucide-react'
import { adminApi } from '@/lib/api'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

export default function AdminServers() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<number|null>(null)
  const toast = useToast()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin','servers', page, search, status],
    queryFn: async () => (await adminApi.servers.list({ page, search: search||undefined, status: status||undefined })).data,
  })
  const servers = data?.data ?? []
  const lastPage = data?.last_page ?? 1
  const inv = () => qc.invalidateQueries({ queryKey: ['admin','servers'] })
  const suspendMut = useMutation({ mutationFn: (id:number) => adminApi.servers.suspend(id), onSuccess: () => { toast.success('Server suspended'); inv() }, onError: () => toast.error('Failed') })
  const unsuspendMut = useMutation({ mutationFn: (id:number) => adminApi.servers.unsuspend(id), onSuccess: () => { toast.success('Server unsuspended'); inv() }, onError: () => toast.error('Failed') })
  const deleteMut = useMutation({ mutationFn: (id:number) => adminApi.servers.delete(id), onSuccess: () => { toast.success('Server deleted'); inv(); setDeleteId(null) }, onError: () => toast.error('Failed') })
  const reprovMut = useMutation({ mutationFn: (id:number) => adminApi.servers.reprovision(id), onSuccess: () => { toast.success('Reprovisioning started'); inv() }, onError: () => toast.error('Failed') })
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Servers</h1><p className="text-slate-400 text-sm">{data?.total ?? 0} total</p></div>
      <div className="flex flex-wrap gap-3">
        <div className="w-64"><Input placeholder="Search name or email..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="input w-auto">
          <option value="">All Statuses</option>
          {['ACTIVE','SUSPENDED','EXPIRED','FAILED','PENDING'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-800">{['Server','Customer','Node','Address','Status','Expires','Actions'].map(h=><th key={h} className="px-3 py-3 text-left table-header">{h}</th>)}</tr></thead>
            <tbody>
              {servers.map((s: Record<string,unknown>) => (
                <tr key={s.id as number} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-3 py-3 font-medium text-white">{s.name as string}</td>
                  <td className="px-3 py-3 text-slate-400 text-xs">{(s.user as Record<string,string>)?.email}</td>
                  <td className="px-3 py-3 text-slate-400 text-xs">{(s.node as Record<string,string>)?.location ?? '-'}</td>
                  <td className="px-3 py-3 text-slate-300 font-mono text-xs">{s.ip ? `${s.ip}:${s.port ?? ''}` : '-'}</td>
                  <td className="px-3 py-3"><StatusBadge status={s.status as string} /></td>
                  <td className="px-3 py-3 text-slate-400 text-xs">{s.expires_at ? formatDate(s.expires_at as string) : '-'}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      {s.status === 'ACTIVE' && <button onClick={() => suspendMut.mutate(s.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-orange-400" title="Suspend"><PauseCircle className="w-3.5 h-3.5"/></button>}
                      {s.status === 'SUSPENDED' && <button onClick={() => unsuspendMut.mutate(s.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-green-400" title="Unsuspend"><PlayCircle className="w-3.5 h-3.5"/></button>}
                      <button onClick={() => reprovMut.mutate(s.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-blue-400" title="Reprovision"><RefreshCw className="w-3.5 h-3.5"/></button>
                      <button onClick={() => setDeleteId(s.id as number)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-red-400" title="Delete"><Trash2 className="w-3.5 h-3.5"/></button>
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
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Server" size="sm">
        <p className="text-slate-400 mb-6">This will permanently delete the server from Pterodactyl. This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => deleteMut.mutate(deleteId!)} loading={deleteMut.isPending}>Delete Server</Button>
        </div>
      </Modal>
    </div>
  )
}