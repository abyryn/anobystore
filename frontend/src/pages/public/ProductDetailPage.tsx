import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Check, ArrowRight, Cpu, HardDrive, Database, Server } from 'lucide-react'
import { productApi } from '@/lib/api'
import type { Product } from '@/types'
import Button from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { useAuthStore } from '@/store/authStore'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productApi.get(slug!),
    select: (res) => res.data.data as Product,
    enabled: !!slug,
  })

  const handleOrder = () => {
    if (!isAuthenticated) {
      navigate(`/register?redirect=/checkout?product=${product?.id}`)
      return
    }
    navigate(`/checkout?product=${product?.id}`)
  }

  if (isLoading) return <PageSpinner />
  if (error || !product) return (
    <div className="text-center py-24 text-slate-400">
      Product not found. <Link to="/pricing" className="text-brand-400 hover:underline">View all plans →</Link>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-6">
        <Link to="/pricing" className="text-sm text-slate-400 hover:text-brand-400 transition-colors">
          ← Back to Pricing
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-black text-white mb-2">
              Minecraft {product.name} Hosting
            </h1>
            {product.description && (
              <p className="text-slate-400 leading-relaxed">{product.description}</p>
            )}
          </div>

          {/* Resources */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Server Resources</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'RAM',      value: `${product.ram} GB`,   icon: Server },
                { label: 'CPU',      value: `${product.cpu}%`,     icon: Cpu },
                { label: 'Storage',  value: `${product.disk} GB`,  icon: HardDrive },
                { label: 'Databases',value: String(product.database_limit), icon: Database },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="text-center p-4 rounded-xl bg-slate-800">
                  <Icon className="w-6 h-6 text-brand-400 mx-auto mb-2" />
                  <p className="text-xl font-bold text-white">{value}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4">Included Features</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-green-400 shrink-0" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Supported software */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Supported Minecraft Software</h2>
            <div className="flex flex-wrap gap-2">
              {['Paper', 'Purpur', 'Vanilla', 'Fabric', 'Forge'].map((sw) => (
                <span key={sw} className="px-3 py-1.5 rounded-lg bg-slate-800 text-sm font-mono text-brand-400 border border-brand-500/20">
                  {sw}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Order card */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-white text-lg mb-1">{product.name} Plan</h3>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-black text-brand-400">{product.price_formatted}</span>
              <span className="text-slate-400 text-sm">
                /{product.billing_period === 'monthly' ? 'month' : product.billing_period}
              </span>
            </div>

            <ul className="space-y-2 mb-6 text-sm">
              {[
                `${product.ram} GB RAM`,
                `${product.cpu}% CPU`,
                `${product.disk} GB NVMe Storage`,
                `${product.backup_limit} Backup${product.backup_limit !== 1 ? 's' : ''}`,
                `${product.database_limit} Database${product.database_limit !== 1 ? 's' : ''}`,
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-slate-300">
                  <Check className="w-4 h-4 text-green-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            {product.node && (
              <p className="text-xs text-slate-500 mb-4">
                📍 {product.node.location}
              </p>
            )}

            <Button onClick={handleOrder} fullWidth size="lg" className="shadow-lg shadow-brand-500/25">
              Order Now <ArrowRight className="w-5 h-5" />
            </Button>

            {!isAuthenticated && (
              <p className="text-xs text-center text-slate-400 mt-3">
                You'll be asked to create an account first.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
