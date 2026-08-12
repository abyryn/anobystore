import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Server, Plus } from 'lucide-react'
import { serverApi } from '@/lib/api'
import type { Server as ServerType } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatDate, timeUntil } from '@/lib/utils'
import Button from '@/components/ui/Button'

export default function ServersPage() {
  const { data, isLoading } = useQuery({ queryKey: ['servers'], queryFn: async () => (await serverApi.list()).data })
  const servers: ServerType[] = data?.data ?? []
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Servers</h1>
          <p className="text-slate-400 text-sm mt-1">{servers.length} server{servers.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/pricing"><Button><Plus className="w-4 h-4" />New Server</Button></Link>
      </div>
      {servers.length === 0 ? (
        <div className="card p-16 text-center">
          <Server className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-6">No servers yet. Choose a plan to get started.</p>
          <Link to="/pricing"><Button size="lg">Browse Hosting Plans</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {servers.map(server => (
            <div key={server.id} className="card p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className={['w-2.5 h-2.5 rounded-full', server.status === 'ACTIVE' ? 'bg-green-400' : 'bg-slate-500'].join(' ')} />
                    <p className="font-semibold text-white">{server.name}</p>
                  </div>
                  {server.address !== 'Provisioning...' && (
                    <p className="text-sm font-mono text-brand-400">{server.address}</p>
                  )}
                </div>
                <StatusBadge status={server.status} />
              </div>
              {server.product && (
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[['RAM', server.product.ram + 'GB'], ['CPU', server.product.cpu + '%'], ['Disk', server.product.disk + 'GB']].map(([l, v]) => (
                    <div key={l} className="bg-slate-800 rounded-lg p-2">
                      <p className="text-xs text-slate-400">{l}</p>
                      <p className="text-sm font-bold text-white">{v}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Expires: {server.expires_at ? formatDate(server.expires_at) : '-'}</span>
                {server.expires_at && server.status === 'ACTIVE' && (
                  <span className="text-yellow-400">{timeUntil(server.expires_at)}</span>
                )}
              </div>
              <div className="flex gap-2">
                <Link to={'/dashboard/servers/' + server.id} className="flex-1">
                  <Button fullWidth variant="secondary" size="sm">Manage</Button>
                </Link>
                {server.panel_url && (
                  <a href={server.panel_url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline">Panel</Button>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}