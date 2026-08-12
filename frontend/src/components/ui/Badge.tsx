import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
}

const variantMap = {
  default: 'text-slate-300 bg-slate-700',
  success: 'text-green-400 bg-green-400/10',
  warning: 'text-yellow-400 bg-yellow-400/10',
  danger:  'text-red-400 bg-red-400/10',
  info:    'text-blue-400 bg-blue-400/10',
  purple:  'text-purple-400 bg-purple-400/10',
}

export default function Badge({ children, className, variant = 'default' }: BadgeProps) {
  return (
    <span className={cn('badge', variantMap[variant], className)}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeProps['variant']> = {
    ACTIVE:          'success',
    SUCCESS:         'success',
    PAID:            'success',
    PENDING:         'warning',
    WAITING_PAYMENT: 'warning',
    PROCESSING:      'info',
    PROVISIONING:    'purple',
    RETRYING:        'warning',
    WAITING:         'warning',
    SUSPENDED:       'warning',
    FAILED:          'danger',
    CANCELLED:       'default',
    EXPIRED:         'danger',
    REFUNDED:        'default',
    DELETED:         'default',
  }

  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>
}
