import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glass?: boolean
}

export default function Card({ children, className, hover, glass }: CardProps) {
  return (
    <div
      className={cn(
        'card',
        hover && 'hover:border-slate-700 transition-colors duration-200',
        glass && 'glass',
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('card-header', className)}>{children}</div>
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('card-body', className)}>{children}</div>
}

export function StatCard({
  label,
  value,
  icon,
  trend,
  color = 'purple',
}: {
  label: string
  value: string | number
  icon: React.ReactNode
  trend?: string
  color?: 'purple' | 'green' | 'blue' | 'orange' | 'red'
}) {
  const colors = {
    purple: 'text-purple-400 bg-purple-400/10',
    green:  'text-green-400 bg-green-400/10',
    blue:   'text-blue-400 bg-blue-400/10',
    orange: 'text-orange-400 bg-orange-400/10',
    red:    'text-red-400 bg-red-400/10',
  }

  return (
    <Card>
      <div className="p-6 flex items-center gap-4">
        <div className={cn('p-3 rounded-xl', colors[color])}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-100 mt-0.5">{value}</p>
          {trend && <p className="text-xs text-slate-500 mt-0.5">{trend}</p>}
        </div>
      </div>
    </Card>
  )
}
