import { Shield, Zap, Cpu, HardDrive, Globe, Clock, Users, Server } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'

const infrastructure = [
  { label: 'CPU',        value: 'Intel Xeon / AMD EPYC', icon: Cpu },
  { label: 'Storage',    value: 'NVMe SSD RAID',         icon: HardDrive },
  { label: 'Network',    value: '10 Gbps Uplink',        icon: Globe },
  { label: 'Datacenters',value: 'Jakarta & Singapore',   icon: Server },
  { label: 'Uptime SLA', value: '99.9%',                 icon: Clock },
  { label: 'DDoS',       value: 'Protected',             icon: Shield },
]

const values = [
  { icon: Zap,    title: 'Instant Provisioning',  desc: 'Your server is ready in under 60 seconds — fully automated, zero waiting.' },
  { icon: Shield, title: 'Security First',         desc: 'DDoS protection, secure payment processing, and encrypted credentials.' },
  { icon: Users,  title: 'Customer Focused',       desc: 'Real support from people who play Minecraft. We understand what you need.' },
  { icon: Globe,  title: 'Indonesia Infrastructure', desc: 'Low-latency servers in Jakarta and Singapore for the best local experience.' },
]

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      {/* Hero */}
      <div className="text-center mb-20">
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-6">
          About <span className="gradient-text">MCHosting</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          We're a team of Minecraft enthusiasts and infrastructure engineers building
          the most seamless hosting experience for Indonesian players and communities.
        </p>
      </div>

      {/* Mission / Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
        <div className="card p-8">
          <h2 className="text-xl font-bold text-brand-400 mb-3">Our Mission</h2>
          <p className="text-slate-400 leading-relaxed">
            To make powerful Minecraft hosting accessible and affordable for everyone in Indonesia —
            from solo builders to large communities — with zero technical friction and instant deployment.
          </p>
        </div>
        <div className="card p-8">
          <h2 className="text-xl font-bold text-blue-400 mb-3">Our Vision</h2>
          <p className="text-slate-400 leading-relaxed">
            To become the leading Minecraft hosting provider in Southeast Asia, known for
            reliability, transparency, and a hosting experience that lets you focus on playing,
            not managing infrastructure.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="mb-20">
        <h2 className="text-2xl font-bold text-white text-center mb-10">What We Stand For</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {values.map((v) => (
            <div key={v.title} className="card p-6 flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0">
                <v.icon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">{v.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure */}
      <div className="mb-20">
        <h2 className="text-2xl font-bold text-white text-center mb-10">Our Infrastructure</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {infrastructure.map(({ label, value, icon: Icon }) => (
            <div key={label} className="card p-5 text-center">
              <Icon className="w-6 h-6 text-brand-400 mx-auto mb-2" />
              <p className="font-semibold text-white text-sm">{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 text-center mt-4">
          Note: Detailed infrastructure specifications are not disclosed publicly for security reasons.
        </p>
      </div>

      {/* CTA */}
      <div className="text-center bg-gradient-to-r from-brand-500/10 to-blue-500/10 border border-brand-500/20 rounded-2xl p-10">
        <h2 className="text-2xl font-bold text-white mb-3">Ready to Host Your Server?</h2>
        <p className="text-slate-400 mb-6">Join hundreds of happy customers and deploy your Minecraft server today.</p>
        <Link to="/pricing">
          <Button size="lg">View Plans</Button>
        </Link>
      </div>
    </div>
  )
}
