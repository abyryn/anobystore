import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Zap, Shield, Clock, Cpu, HardDrive, Globe,
  ChevronRight, Star, Server, Users, Check, ArrowRight,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { productApi } from '@/lib/api'
import type { Product } from '@/types'
import { formatRupiah } from '@/lib/utils'

const features = [
  { icon: Zap,       title: 'Instant Deployment',   desc: 'Server ready in under 60 seconds after payment confirmation.' },
  { icon: Shield,    title: 'DDoS Protection',       desc: 'Enterprise-grade protection keeps your server online and secure.' },
  { icon: Clock,     title: '24/7 Uptime',           desc: 'Our infrastructure never sleeps — your server is always on.' },
  { icon: Cpu,       title: 'High Performance CPU',  desc: 'Latest-gen processors ensure smooth gameplay even under load.' },
  { icon: HardDrive, title: 'NVMe SSD Storage',      desc: 'Ultra-fast NVMe drives for lightning-quick world loading.' },
  { icon: Globe,     title: 'Indonesia Datacenters', desc: 'Low-latency servers located in Jakarta and Singapore.' },
]

const faqs = [
  { q: 'How fast is provisioning?', a: 'Your server is automatically created within 60 seconds of payment confirmation. No manual steps required.' },
  { q: 'What Minecraft versions are supported?', a: 'We support all major Java Edition versions from 1.8 through the latest release, with Paper, Purpur, Vanilla, Fabric, and Forge.' },
  { q: 'Can I upgrade my plan?', a: 'Yes — contact support and we\'ll migrate your server data to a larger plan with minimal downtime.' },
  { q: 'How do I manage my server?', a: 'All servers are managed through the Pterodactyl panel. A direct link to your panel is shown in your dashboard.' },
  { q: 'What happens if I don\'t renew?', a: 'Your server is suspended on the expiry date with a 3-day grace period, then deleted. We send reminders at 7, 3, and 1 day before expiry.' },
  { q: 'Is there a free trial?', a: 'We don\'t offer free trials currently, but our Starter plan at Rp15.000/month is the most affordable way to get started.' },
]

const testimonials = [
  { name: 'Budi S.',   role: 'Server Owner',    text: 'Instantly provisioned. My SMP server was up in less than a minute. Incredible.',         rating: 5 },
  { name: 'Rina K.',   role: 'Gaming Community', text: 'Best hosting I\'ve used. Low ping for my Indonesian players and rock-solid uptime.',       rating: 5 },
  { name: 'Agus P.',   role: 'Modpack Creator',  text: 'Running a 200-mod pack on the Premium plan with zero issues. The performance is amazing.', rating: 5 },
]

export default function HomePage() {
  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: () => productApi.list(),
    select: (res) => (res.data.data as Product[]).slice(0, 3),
  })

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center bg-hero-gradient overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -right-40 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6 animate-fade-in">
            <Zap className="w-4 h-4" />
            <span>Instant Minecraft Server Hosting</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 animate-slide-up">
            High Performance<br />
            <span className="gradient-text">Minecraft Hosting</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed">
            Deploy your Minecraft server instantly with affordable pricing and powerful infrastructure.
            Automated provisioning. No waiting. No hassle.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link to="/pricing">
              <Button size="lg" className="shadow-lg shadow-brand-500/25">
                View Pricing <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="secondary">
                Get Started Free
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-16 animate-fade-in">
            {[
              { label: 'Servers Deployed', value: '1,000+' },
              { label: 'Happy Customers',  value: '500+' },
              { label: 'Uptime',           value: '99.9%' },
              { label: 'Avg Deploy Time',  value: '<60s' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Why Choose MCHosting?</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Everything you need for a great Minecraft experience, fully automated.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat) => (
            <div key={feat.title} className="card p-6 hover:border-brand-500/30 transition-colors duration-200">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
                <feat.icon className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing preview ───────────────────────────────────────── */}
      {productsData && productsData.length > 0 && (
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Simple, Transparent Pricing</h2>
              <p className="text-slate-400">No hidden fees. Choose the plan that fits your server.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {productsData.map((product) => (
                <PricingCard key={product.id} product={product} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/pricing">
                <Button variant="outline" size="lg">
                  View All Plans <ChevronRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Supported versions ────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">All Minecraft Software Supported</h2>
          <p className="text-slate-400">Pick your preferred server software at checkout.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          {['Paper', 'Purpur', 'Vanilla', 'Fabric', 'Forge'].map((sw) => (
            <div key={sw} className="px-6 py-3 card rounded-xl font-mono text-sm font-semibold text-brand-400 border border-brand-500/20">
              {sw}
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Trusted by Players Across Indonesia</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card p-6">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-white text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <details key={faq.q} className="card group">
              <summary className="px-6 py-4 cursor-pointer font-medium text-slate-200 hover:text-white list-none flex items-center justify-between">
                {faq.q}
                <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-90 shrink-0" />
              </summary>
              <p className="px-6 pb-4 text-sm text-slate-400 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-r from-brand-500/10 to-blue-500/10 border border-brand-500/20 rounded-3xl p-12">
          <Server className="w-12 h-12 text-brand-400 mx-auto mb-4" />
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Launch Your Server?
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Join thousands of players hosting their Minecraft worlds with us. Deploy in under 60 seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/pricing">
              <Button size="lg">
                Choose a Plan <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/about">
              <Button size="lg" variant="secondary">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function PricingCard({ product }: { product: Product }) {
  return (
    <div className={`card p-6 flex flex-col relative ${product.is_featured ? 'border-brand-500/50 ring-1 ring-brand-500/30' : ''}`}>
      {product.is_featured && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="px-3 py-1 bg-brand-500 text-white text-xs font-bold rounded-full">Most Popular</span>
        </div>
      )}
      <h3 className="text-lg font-bold text-white mb-1">{product.name}</h3>
      <div className="flex items-baseline gap-1 mb-4">
        <span className="text-3xl font-black text-brand-400">{product.price_formatted}</span>
        <span className="text-slate-400 text-sm">/{product.billing_period === 'monthly' ? 'mo' : product.billing_period}</span>
      </div>
      <ul className="space-y-2 mb-6 flex-1">
        {[
          `${product.ram} GB RAM`,
          `${product.cpu}% CPU`,
          `${product.disk} GB NVMe`,
          `${product.backup_limit} Backup${product.backup_limit !== 1 ? 's' : ''}`,
          `${product.database_limit} Database${product.database_limit !== 1 ? 's' : ''}`,
          ...(product.features ?? []),
        ].map((feat) => (
          <li key={feat} className="flex items-center gap-2 text-sm text-slate-300">
            <Check className="w-4 h-4 text-green-400 shrink-0" />
            {feat}
          </li>
        ))}
      </ul>
      <Link to={`/hosting/minecraft/${product.slug}`}>
        <Button fullWidth variant={product.is_featured ? 'primary' : 'secondary'}>
          Order Now
        </Button>
      </Link>
    </div>
  )
}
