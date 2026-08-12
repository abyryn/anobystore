import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatRupiah(amount: number): string {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(amount)
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeUntil(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const diff = new Date(dateStr).getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days > 0) return `${days} day${days !== 1 ? 's' : ''}`
  const hours = Math.floor(diff / (1000 * 60 * 60))
  return `${hours} hour${hours !== 1 ? 's' : ''}`
}

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING:         'text-yellow-400 bg-yellow-400/10',
  WAITING_PAYMENT: 'text-orange-400 bg-orange-400/10',
  PAID:            'text-blue-400 bg-blue-400/10',
  PROCESSING:      'text-blue-400 bg-blue-400/10',
  PROVISIONING:    'text-purple-400 bg-purple-400/10',
  ACTIVE:          'text-green-400 bg-green-400/10',
  FAILED:          'text-red-400 bg-red-400/10',
  CANCELLED:       'text-gray-400 bg-gray-400/10',
  EXPIRED:         'text-red-400 bg-red-400/10',
  REFUNDED:        'text-gray-400 bg-gray-400/10',
}

export const SERVER_STATUS_COLORS: Record<string, string> = {
  PENDING:   'text-yellow-400 bg-yellow-400/10',
  ACTIVE:    'text-green-400 bg-green-400/10',
  SUSPENDED: 'text-orange-400 bg-orange-400/10',
  EXPIRED:   'text-red-400 bg-red-400/10',
  DELETED:   'text-gray-400 bg-gray-400/10',
  FAILED:    'text-red-400 bg-red-400/10',
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}
