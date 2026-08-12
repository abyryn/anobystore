import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-4 bg-slate-950">
      <div>
        <h1 className="text-9xl font-black text-brand-500 mb-4">404</h1>
        <p className="text-2xl font-bold text-white mb-2">Page not found</p>
        <p className="text-slate-400 mb-8">The page you are looking for does not exist.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition-colors">
          <Home className="w-4 h-4" /> Go Home
        </Link>
      </div>
    </div>
  )
}