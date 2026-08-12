import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { productApi, orderApi } from '@/lib/api'
import type { Product } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatRupiah } from '@/lib/utils'
import { ToastProvider, useToast } from '@/components/ui/Toast'
import { ShoppingCart, Server, User } from 'lucide-react'

const schema = z.object({
  server_name:       z.string().min(3, 'Server name must be at least 3 characters').max(100),
  minecraft_version: z.string().min(1, 'Select a Minecraft version'),
  software:          z.enum(['paper', 'purpur', 'vanilla', 'fabric', 'forge'], {
    errorMap: () => ({ message: 'Select server software' }),
  }),
})
type FormData = z.infer<typeof schema>

const MC_VERSIONS = ['1.21', '1.20.6', '1.20.4', '1.20.1', '1.19.4', '1.18.2', '1.17.1', '1.16.5', '1.12.2', '1.8.9']
const SOFTWARE_OPTIONS = [
  { value: 'paper',   label: 'Paper (Recommended)' },
  { value: 'purpur',  label: 'Purpur' },
  { value: 'vanilla', label: 'Vanilla' },
  { value: 'fabric',  label: 'Fabric' },
  { value: 'forge',   label: 'Forge' },
]

function CheckoutForm() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast    = useToast()
  const productId = Number(params.get('product'))

  const { data: allProducts, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => productApi.list(),
    select: (res) => res.data.data as Product[],
  })

  const product = allProducts?.find((p) => p.id === productId)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      minecraft_version: '1.20.4',
      software: 'paper',
    },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      orderApi.create({ product_id: productId, ...data }),
    onSuccess: async (res) => {
      const order = res.data.data
      // Immediately create payment
      try {
        const payRes = await orderApi.createPayment(order.id)
        const payUrl = payRes.data.data.payment_url
        navigate(`/checkout/payment/${order.id}`, { state: { paymentUrl: payUrl, order } })
      } catch {
        toast.error('Order created but payment setup failed. Go to Orders to retry.')
        navigate('/dashboard/orders')
      }
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Checkout failed.'
      toast.error(msg)
    },
  })

  if (isLoading) return <PageSpinner />

  if (!product) return (
    <div className="text-center py-24 text-slate-400">
      Product not found. Please go back to <a href="/pricing" className="text-brand-400 hover:underline">pricing</a>.
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
          <ShoppingCart className="w-8 h-8 text-brand-400" />
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Server info */}
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Server className="w-5 h-5 text-brand-400" /> Server Configuration
              </h2>
              <form id="checkout-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4" noValidate>
                <Input
                  label="Server Name"
                  placeholder="My Survival World"
                  error={errors.server_name?.message}
                  {...register('server_name')}
                />
                <Select
                  label="Minecraft Version"
                  options={MC_VERSIONS.map((v) => ({ value: v, label: v }))}
                  error={errors.minecraft_version?.message}
                  {...register('minecraft_version')}
                />
                <Select
                  label="Server Software"
                  options={SOFTWARE_OPTIONS}
                  error={errors.software?.message}
                  {...register('software')}
                />
              </form>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-8">
              <h2 className="font-semibold text-white mb-4">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Plan</span>
                  <span className="text-white font-medium">{product.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">RAM</span>
                  <span className="text-white">{product.ram} GB</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">CPU</span>
                  <span className="text-white">{product.cpu}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Storage</span>
                  <span className="text-white">{product.disk} GB NVMe</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Billing</span>
                  <span className="text-white capitalize">{product.billing_period}</span>
                </div>
                <div className="divider" />
                <div className="flex justify-between font-bold">
                  <span className="text-slate-100">Total</span>
                  <span className="text-brand-400 text-lg">{product.price_formatted}</span>
                </div>
              </div>

              <Button
                form="checkout-form"
                type="submit"
                fullWidth
                size="lg"
                loading={mutation.isPending}
                className="shadow-lg shadow-brand-500/25"
              >
                Proceed to Payment
              </Button>
              <p className="text-xs text-center text-slate-500 mt-3">
                Your server will be created automatically after payment is confirmed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return <ToastProvider><CheckoutForm /></ToastProvider>
}
