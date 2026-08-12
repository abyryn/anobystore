import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { CheckCircle, XCircle } from 'lucide-react'
import { adminApi } from '@/lib/api'
import { PageSpinner } from '@/components/ui/Spinner'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import { useForm } from 'react-hook-form'

export default function AdminSettings() {
  const [tab, setTab] = useState<'pterodactyl'|'payment'>('pterodactyl')
  const [testResult, setTestResult] = useState<boolean|null>(null)
  const toast = useToast()

  const { data: pteroData, isLoading: pteroLoading } = useQuery({ queryKey: ['admin','settings','pterodactyl'], queryFn: async () => (await adminApi.settings.getPterodactyl()).data.data })
  const { data: payData, isLoading: payLoading } = useQuery({ queryKey: ['admin','settings','payment'], queryFn: async () => (await adminApi.settings.getPayment()).data.data })

  const pteroForm = useForm({ defaultValues: { url: '', api_key: '', default_node: '', default_nest: '', default_egg: '' } })
  const payForm = useForm({ defaultValues: { provider: 'midtrans', environment: 'sandbox', api_key: '', secret_key: '', merchant_id: '', webhook_secret: '' } })

  const savePteroMut = useMutation({ mutationFn: (d: Record<string,unknown>) => adminApi.settings.savePterodactyl(d), onSuccess: () => toast.success('Pterodactyl config saved'), onError: () => toast.error('Failed to save') })
  const savePayMut = useMutation({ mutationFn: (d: Record<string,unknown>) => adminApi.settings.savePayment(d), onSuccess: () => toast.success('Payment config saved'), onError: () => toast.error('Failed to save') })
  const testMut = useMutation({ mutationFn: () => adminApi.settings.testPterodactyl(), onSuccess: (res) => setTestResult(res.data.connected), onError: () => setTestResult(false) })

  if (pteroLoading || payLoading) return <PageSpinner />

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="text-2xl font-bold text-white">Settings</h1></div>
      <div className="flex gap-1 p-1 bg-slate-800 rounded-xl w-fit">
        {(['pterodactyl','payment'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={['px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize', tab===t ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-white'].join(' ')}>{t}</button>
        ))}
      </div>
      {tab === 'pterodactyl' && (
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Pterodactyl Configuration</h2>
          <form onSubmit={pteroForm.handleSubmit(d => savePteroMut.mutate(d as Record<string,unknown>))} className="space-y-4">
            <Input label="Panel URL" placeholder="https://panel.example.com" defaultValue={pteroData?.url} {...pteroForm.register('url')} />
            <Input label="Application API Key" type="password" placeholder={pteroData?.api_key_set ? '(set - leave blank to keep)' : 'ptla_...'} {...pteroForm.register('api_key')} hint="Only fill to change the existing key" />
            <div className="grid grid-cols-3 gap-4">
              <Input label="Default Node ID" type="number" defaultValue={pteroData?.default_node} {...pteroForm.register('default_node')} />
              <Input label="Default Nest ID" type="number" defaultValue={pteroData?.default_nest} {...pteroForm.register('default_nest')} />
              <Input label="Default Egg ID" type="number" defaultValue={pteroData?.default_egg} {...pteroForm.register('default_egg')} />
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit" loading={savePteroMut.isPending}>Save Config</Button>
              <Button type="button" variant="secondary" onClick={() => testMut.mutate()} loading={testMut.isPending}>Test Connection</Button>
              {testResult !== null && (
                <span className={['flex items-center gap-1.5 text-sm font-medium', testResult ? 'text-green-400' : 'text-red-400'].join(' ')}>
                  {testResult ? <CheckCircle className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>}
                  {testResult ? 'Connection successful' : 'Connection failed'}
                </span>
              )}
            </div>
          </form>
        </div>
      )}
      {tab === 'payment' && (
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Payment Configuration</h2>
          <form onSubmit={payForm.handleSubmit(d => savePayMut.mutate(d as Record<string,unknown>))} className="space-y-4">
            <Select label="Payment Provider" options={[{value:'midtrans',label:'Midtrans'},{value:'xendit',label:'Xendit'},{value:'tripay',label:'Tripay'},{value:'duitku',label:'Duitku'}]} defaultValue={payData?.provider} {...payForm.register('provider')} />
            <Select label="Environment" options={[{value:'sandbox',label:'Sandbox'},{value:'production',label:'Production'}]} defaultValue={payData?.environment} {...payForm.register('environment')} />
            <Input label="API Key / Client Key" type="password" placeholder={payData?.api_key_set ? '(set)' : 'Enter API key'} {...payForm.register('api_key')} />
            <Input label="Secret Key / Server Key" type="password" placeholder={payData?.secret_key_set ? '(set)' : 'Enter secret key'} {...payForm.register('secret_key')} />
            <Input label="Merchant ID" defaultValue={payData?.merchant_id} {...payForm.register('merchant_id')} />
            <Input label="Webhook Secret" type="password" placeholder="(set - leave blank to keep)" {...payForm.register('webhook_secret')} />
            <Button type="submit" loading={savePayMut.isPending}>Save Config</Button>
          </form>
        </div>
      )}
    </div>
  )
}