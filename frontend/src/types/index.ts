// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number
  name: string
  email: string
  username: string
  roles: string[]
  is_admin: boolean
  created_at: string
}

// ─── Products ────────────────────────────────────────────────────────────────

export interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  price: number
  price_formatted: string
  billing_period: 'monthly' | 'quarterly' | 'yearly'
  ram: number
  cpu: number
  disk: number
  backup_limit: number
  database_limit: number
  allocation_limit: number
  node_id?: number | null
  nest_id?: number | null
  egg_id?: number | null
  docker_image?: string | null
  startup_command?: string | null
  environment_variables?: Record<string, unknown> | null
  features: string[]
  is_active?: boolean
  is_featured: boolean
  sort_order: number
  node: { location: string; fqdn: string } | null
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'PENDING'
  | 'WAITING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'PROVISIONING'
  | 'ACTIVE'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUNDED'

export interface OrderItem {
  product_name: string
  price: number
  quantity: number
  configuration_json: Record<string, unknown>
}

export interface Order {
  id: number
  order_number: string
  status: OrderStatus
  subtotal: number
  discount: number
  total: number
  paid_at: string | null
  created_at: string
  items: OrderItem[]
  latest_payment: {
    status: string
    payment_url: string | null
    expired_at: string | null
  } | null
  server: { id: number; status: string } | null
}

// ─── Payments ────────────────────────────────────────────────────────────────

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'REFUNDED'

export interface Payment {
  id: number
  order_id: number
  provider: string
  transaction_id: string | null
  amount: number
  status: PaymentStatus
  payment_url: string | null
  paid_at: string | null
  expired_at: string | null
}

// ─── Servers ─────────────────────────────────────────────────────────────────

export type ServerStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'DELETED' | 'FAILED'
export type ProvisioningStatus = 'WAITING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'RETRYING'

export interface Server {
  id: number
  name: string
  status: ServerStatus
  provisioning_status: ProvisioningStatus
  address: string
  ip: string | null
  port: number | null
  software: string | null
  minecraft_version: string | null
  expires_at: string | null
  panel_url: string
  product: {
    name: string
    ram: number
    cpu: number
    disk: number
  } | null
  node: { location: string; fqdn: string } | null
  provisioning_logs?: ProvisioningLog[]
}

export interface ProvisioningLog {
  step: string
  status: string
  message: string
  created_at: string
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface Notification {
  id: number
  type: string
  title: string
  message: string
  data: Record<string, unknown> | null
  read_at: string | null
  created_at: string
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface AdminStats {
  total_customers: number
  total_orders: number
  total_revenue: number
  active_servers: number
  pending_payments: number
  failed_provisioning: number
  expired_servers: number
  suspended_servers: number
}

export interface ChartDataPoint {
  month: string
  revenue?: number
  total?: number
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}
