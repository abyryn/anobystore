import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { adminApi } from '@/lib/api'
import type { Product } from '@/types'
import { StatusBadge } from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import { formatRupiah } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import { useForm } from 'react-hook-form'

type FormData = { name:string; description:string; price:number; billing_period:string; ram:number; cpu:number; disk:number; backup_limit:number; database_limit:number; node_id:number; nest_id:number; egg_id:number; docker_image:string; startup_command:string; is_active:boolean }

export default function AdminProducts() {
  const [modal, setModal] = useState<'create'|'edit'|null>(null)
  const [editing, setEditing] = useState<Product|null>(null)
  const toast = useToast()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['admin','products'], queryFn: async () => (await adminApi.products.list()).data })
  const products: Product[] = data?.data ?? []
  const { register, handleSubmit, reset, formState:{ isSubmitting } } = useForm<FormData>()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin','products'] })
  const createMut = useMutation({ mutationFn: (d: Record<string,unknown>) => adminApi.products.create(d), onSuccess: () => { toast.success('Product created'); invalidate(); setModal(null); reset() }, onError: () => toast.error('Failed to create product') })
  const updateMut = useMutation({ mutationFn: (d: Record<string,unknown>) => adminApi.products.update(editing!.id, d), onSuccess: () => { toast.success('Product updated'); invalidate(); setModal(null) }, onError: () => toast.error('Failed to update product') })
  const toggleMut = useMutation({ mutationFn: (id: number) => adminApi.products.toggle(id), onSuccess: () => invalidate() })
  const onSubmit = (d: FormData) => modal === 'create' ? createMut.mutate(d as unknown as Record<string,unknown>) : updateMut.mutate(d as unknown as Record<string,unknown>)
  const openEdit = (p: Product) => { setEditing(p); setModal('edit'); reset({ name:p.name, description:p.description??'', price:p.price, billing_period:p.billing_period, ram:p.ram, cpu:p.cpu, disk:p.disk, backup_limit:p.backup_limit, database_limit:p.database_limit, docker_image:p.docker_image??'', startup_command:'' }) }
  if (isLoading) return <PageSpinner />
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Products</h1><p className="text-slate-400 text-sm">{products.length} packages</p></div>
        <Button onClick={() => { setModal('create'); reset() }}><Plus className="w-4 h-4" />New Product</Button>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-800">{['Name','Price','RAM','CPU','Disk','Status','Actions'].map(h=><th key={h} className="px-4 py-3 text-left table-header">{h}</th>)}</tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                  <td className="px-4 py-3 text-brand-400">{p.price_formatted}</td>
                  <td className="px-4 py-3 text-slate-300">{p.ram} GB</td>
                  <td className="px-4 py-3 text-slate-300">{p.cpu}%</td>
                  <td className="px-4 py-3 text-slate-300">{p.disk} GB</td>
                  <td className="px-4 py-3"><StatusBadge status={p.is_active ? 'ACTIVE' : 'SUSPENDED'} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white" aria-label="Edit"><Pencil className="w-4 h-4"/></button>
                      <button onClick={() => toggleMut.mutate(p.id)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white" aria-label="Toggle">{p.is_active ? <ToggleRight className="w-4 h-4 text-green-400"/> : <ToggleLeft className="w-4 h-4"/>}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Product' : 'Edit Product'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Name" {...register('name',{required:true})} />
            <Select label="Billing" options={[{value:'monthly',label:'Monthly'},{value:'quarterly',label:'Quarterly'},{value:'yearly',label:'Yearly'}]} {...register('billing_period')} />
          </div>
          <Input label="Price (Rp)" type="number" {...register('price',{required:true,valueAsNumber:true})} />
          <div className="grid grid-cols-3 gap-4">
            <Input label="RAM (GB)" type="number" {...register('ram',{required:true,valueAsNumber:true})} />
            <Input label="CPU (%)" type="number" {...register('cpu',{required:true,valueAsNumber:true})} />
            <Input label="Disk (GB)" type="number" {...register('disk',{required:true,valueAsNumber:true})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Backup Limit" type="number" {...register('backup_limit',{valueAsNumber:true})} />
            <Input label="DB Limit" type="number" {...register('database_limit',{valueAsNumber:true})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Pterodactyl Nest ID" type="number" {...register('nest_id',{valueAsNumber:true})} />
            <Input label="Pterodactyl Egg ID" type="number" {...register('egg_id',{valueAsNumber:true})} />
          </div>
          <Input label="Docker Image" {...register('docker_image')} />
          <Input label="Description" {...register('description')} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting || createMut.isPending || updateMut.isPending}>Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}