import { Link } from 'react-router-dom'
import { Zap, Github, Twitter, MessageCircle } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="gradient-text">MCHosting</span>
            </Link>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              High performance Minecraft hosting with instant server deployment, affordable pricing,
              and automated provisioning powered by Pterodactyl.
            </p>
            <div className="flex gap-4 mt-4">
              <a href="#" aria-label="GitHub" className="text-slate-500 hover:text-slate-300 transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" aria-label="Twitter" className="text-slate-500 hover:text-slate-300 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" aria-label="Discord" className="text-slate-500 hover:text-slate-300 transition-colors">
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Hosting */}
          <div>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Hosting</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link to="/hosting/minecraft/starter" className="hover:text-white transition-colors">Starter</Link></li>
              <li><Link to="/hosting/minecraft/basic" className="hover:text-white transition-colors">Basic</Link></li>
              <li><Link to="/hosting/minecraft/pro" className="hover:text-white transition-colors">Pro</Link></li>
              <li><Link to="/hosting/minecraft/premium" className="hover:text-white transition-colors">Premium</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Company</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
              <li><a href="mailto:support@mchosting.com" className="hover:text-white transition-colors">Support</a></li>
            </ul>
          </div>
        </div>

        <div className="divider mt-8 mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} MCHosting. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
