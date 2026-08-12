import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Copy, ExternalLink, RefreshCw, Server, Calendar } from 'lucide-react'
import { serverApi } from '@/lib/api'
import type { Server as ServerType } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, copyToClipboard } from '@/lib/utils'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export default function ServerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  const { data, isLoading } = useQuery({
    queryKey: ['server', id],
    queryFn: async () => (await serverApi.get(Number(id))).data.data as ServerType,
    refetchInterval: (q) => q.state.data?.provisioning_status === 'PROCESSING' ? 3000 : false,
  })
  const renewMutation = useMutation({
    mutationFn: () => serverApi.renew(Number(id)),
    onSuccess: (res) => { toast.success('Renewal order created!'); window.open(res.data.data.payment_url, '_blank') },
    onError: () => toast.error('Renewal failed. Please try again.'),
  })
  const handleCopy = async (text: string) => { await copyToClipboard(text); toast.success('Copied!') }
  if (isLoading) return <PageSpinner />
  if (!data) return <div className="text-center text-slate-400 py-20">Server not found. <Link to="/dashboard/servers" className="text-brand-400">Back</Link></div>
  const server = data
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/dashboard/servers" className="hover:text-white">Servers</Link>
        <span>/</span>
        <span className="text-white">{server.name}</span>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{server.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={server.status} />
            <StatusBadge status={server.provisioning_status} />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {server.panel_url && (
            <a href={server.panel_url} target="_blank" rel="noopener noreferrer">
              <Button><ExternalLink className="w-4 h-4" />Open Panel</Button>
            </a>
          )}
          {['ACTIVE', 'SUSPENDED', 'EXPIRED'].includes(server.status) && (
            <Button variant="secondary" onClick={() => renewMutation.mutate()} loading={renewMutation.isPending}>
              <RefreshCw className="w-4 h-4" />Renew
            </Button>
          )}
        </div>
      </div>
      {server.ip && server.port && (
        <div className="card p-6">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Server Address</p>
          <div className="flex items-center gap-3">
            <code className="text-2xl font-mono font-bold text-brand-400">{server.address}</code>
            <button onClick={() => handleCopy(server.address)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white" aria-label="Copy address">
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      {server.provisioning_status === 'PROCESSING' && (
        <div className="card p-6 border-brand-500/30">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="w-5 h-5 text-brand-400 animate-spin" />
            <p className="font-semibold text-white">Server is being provisioned...</p>
          </div>
          {(server.provisioning_logs ?? []).slice(-5).map((log, i) => (
            <div key={i} className="flex items-center gap-2 text-sm py-1">
              <div className={['w-1.5 h-1.5 rounded-full', log.status === 'success' ? 'bg-green-400' : log.status === 'failed' ? 'bg-red-400' : 'bg-yellow-400'].join(' ')} />
              <span className="text-slate-300">{log.step}</span>
              <span className="text-slate-500 ml-auto text-xs">{log.status}</span>
            </div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {server.product && (
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><Server className="w-4 h-4 text-brand-400" />Resources</h2>
            <div className="space-y-3">
              {[['Plan', server.product.name], ['RAM', server.product.ram + ' GB'], ['CPU', server.product.cpu + '%'], ['Storage', server.product.disk + ' GB']].map(([l, v]) => (
                <div key={l} className="flex justify-between text-sm">
                  <span className="text-slate-400">{l}</span>
                  <span className="font-medium text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-brand-400" />Details</h2>
          <div className="space-y-3">
            {[['Software', server.software ?? '-'], ['Version', server.minecraft_version ?? '-'], ['Expires', server.expires_at ? formatDate(server.expires_at) : '-'], ['Location', server.node?.location ?? '-']].map(([l, v]) => (
              <div key={l} className="flex justify-between text-sm">
                <span className="text-slate-400">{l}</span>
                <span className="font-medium text-white">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}