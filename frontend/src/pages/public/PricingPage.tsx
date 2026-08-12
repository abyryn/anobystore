import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Check, Zap } from 'lucide-react'
import { productApi } from '@/lib/api'
import type { Product } from '@/types'
import Button from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/utils'

export default function PricingPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: () => productApi.list(),
    select: (res) => res.data.data as Product[],
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
          Choose Your <span className="gradient-text">Minecraft Plan</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-lg">
          All plans include instant provisioning, DDoS protection, and 24/7 uptime.
          No contracts, cancel anytime.
        </p>
      </div>

      {isLoading && <PageSpinner />}

      {error && (
        <div className="text-center text-red-400 py-12">
          Failed to load pricing. Please try again.
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {data.map((product) => (
            <PricingCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Comparison notes */}
      <div className="mt-20 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-white text-center mb-8">What's included in every plan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            'Instant server provisioning',
            'Pterodactyl panel access',
            'DDoS protection',
            '24/7 server availability',
            'Automated backups',
            'Multiple Minecraft software',
            'Custom server name',
            'Expiration reminders',
            'Server renewal',
            'Priority support',
          ].map((item) => (
            <div key={item} className="flex items-center gap-3 text-slate-300 text-sm">
              <Check className="w-4 h-4 text-green-400 shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PricingCard({ product }: { product: Product }) {
  return (
    <div
      className={cn(
        'card flex flex-col relative transition-all duration-200 hover:border-brand-500/30',
        product.is_featured && 'border-brand-500/50 ring-1 ring-brand-500/20 scale-105'
      )}
    >
      {product.is_featured && (
        <div className="absolute -top-4 inset-x-0 flex justify-center">
          <span className="px-4 py-1.5 bg-brand-500 text-white text-xs font-bold rounded-full shadow-lg shadow-brand-500/30">
            ⭐ Most Popular
          </span>
        </div>
      )}

      <div className="p-6 border-b border-slate-800">
        <h3 className="text-xl font-bold text-white mb-1">{product.name.toUpperCase()}</h3>
        <div className="flex items-baseline gap-1 mt-3">
          <span className="text-3xl font-black text-brand-400">{product.price_formatted}</span>
          <span className="text-slate-400 text-sm">
            /{product.billing_period === 'monthly' ? 'month' : product.billing_period}
          </span>
        </div>
        {product.description && (
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">{product.description}</p>
        )}
      </div>

      <div className="p-6 flex-1">
        {/* Resources */}
        <div className="space-y-2 mb-4">
          {[
            { label: 'RAM',      value: `${product.ram} GB` },
            { label: 'CPU',      value: `${product.cpu}%` },
            { label: 'Storage',  value: `${product.disk} GB NVMe` },
            { label: 'Backups',  value: String(product.backup_limit) },
            { label: 'Databases',value: String(product.database_limit) },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <span className="text-slate-400">{label}</span>
              <span className="font-semibold text-slate-100">{value}</span>
            </div>
          ))}
        </div>

        {/* Features */}
        {product.features && product.features.length > 0 && (
          <ul className="space-y-1.5 mb-6">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-sm text-slate-300">
                <Check className="w-3.5 h-3.5 text-green-400 shrink-0" />
                {feat}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-6 pt-0">
        <Link to={`/hosting/minecraft/${product.slug}`}>
          <Button
            fullWidth
            variant={product.is_featured ? 'primary' : 'secondary'}
            className={product.is_featured ? 'shadow-lg shadow-brand-500/25' : ''}
          >
            ORDER NOW
          </Button>
        </Link>
      </div>
    </div>
  )
}
