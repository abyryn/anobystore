import{useParams,useLocation,useNavigate,Link}from'react-router-dom'
import{useQuery}from'@tanstack/react-query'
import{useEffect,useState}from'react'
import{CheckCircle,Clock,ExternalLink,RefreshCw,XCircle}from'lucide-react'
import{orderApi}from'@/lib/api'
import type{Order}from'@/types'
import Button from'@/components/ui/Button'
import{PageSpinner}from'@/components/ui/Spinner'
import{formatRupiah,formatDateTime}from'@/lib/utils'
import{ToastProvider}from'@/components/ui/Toast'
function PaymentContent(){
  const{orderId}=useParams<{orderId:string}>()
  const location=useLocation()
  const navigate=useNavigate()
  const[polling,setPolling]=useState(true)
  const paymentUrl=(location.state as {paymentUrl?:string}|null)?.paymentUrl
  const{data:order,isLoading}=useQuery({queryKey:['order',orderId],queryFn:async()=>(await orderApi.get(Number(orderId))).data.data as Order,enabled:!!orderId,refetchInterval:polling?5000:false})
  useEffect(()=>{
    if(!order)return
    if(['ACTIVE','FAILED','CANCELLED','EXPIRED'].includes(order.status))setPolling(false)
    if(['ACTIVE','PROVISIONING','PAID'].includes(order.status)){const t=setTimeout(()=>navigate('/dashboard/servers'),5000);return()=>clearTimeout(t)}
  },[order,navigate])
  if(isLoading)return<PageSpinner/>
  const payment=order?.latest_payment
  const isPaid=['PAID','PROCESSING','PROVISIONING','ACTIVE'].includes(order?.status??'')
  const isFailed=['FAILED','CANCELLED','EXPIRED'].includes(order?.status??'')
  return(<div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12"><div className="w-full max-w-md"><div className="text-center mb-8"><div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isPaid?'bg-green-400/10':isFailed?'bg-red-400/10':'bg-yellow-400/10 animate-pulse-slow'}`}>{isPaid?<CheckCircle className="w-10 h-10 text-green-400"/>:isFailed?<XCircle className="w-10 h-10 text-red-400"/>:<Clock className="w-10 h-10 text-yellow-400"/>}</div><h1 className="text-2xl font-bold text-white">{isPaid?'Payment Received!':isFailed?'Payment Failed':'Waiting for Payment'}</h1><p className="text-slate-400 text-sm mt-2">{isPaid?'Your server is being provisioned...':isFailed?'Payment not completed.':'Complete payment below.'}</p></div><div className="card p-6 space-y-4">{order&&<><div className="flex justify-between text-sm"><span className="text-slate-400">Order</span><span className="font-mono text-white">{order.order_number}</span></div><div className="flex justify-between text-sm"><span className="text-slate-400">Amount</span><span className="font-bold text-brand-400">{formatRupiah(order.total)}</span></div>{payment?.expired_at&&!isPaid&&<div className="flex justify-between text-sm"><span className="text-slate-400">Expires</span><span className="text-yellow-400">{formatDateTime(payment.expired_at)}</span></div>}<div className="flex justify-between text-sm"><span className="text-slate-400">Status</span><span className={`font-semibold ${isPaid?'text-green-400':isFailed?'text-red-400':'text-yellow-400'}`}>{order.status}</span></div></>}<div className="divider"/>{!isPaid&&!isFailed&&<div className="space-y-3">{paymentUrl&&<a href={paymentUrl}target="_blank"rel="noopener noreferrer"><Button fullWidth size="lg"><ExternalLink className="w-4 h-4"/>Open Payment Page</Button></a>}<p className="text-xs text-center text-slate-500 flex items-center justify-center gap-1"><RefreshCw className="w-3 h-3 animate-spin"/>Checking status...</p></div>}{isPaid&&<div className="text-center space-y-3"><p className="text-sm text-green-400">Your server is being created!</p><Link to="/dashboard/servers"><Button fullWidth>Go to My Servers</Button></Link></div>}{isFailed&&<div className="space-y-3"><Link to="/pricing"><Button fullWidth>Try Again</Button></Link><Link to="/dashboard/orders"><Button fullWidth variant="secondary">View Orders</Button></Link></div>}</div></div></div>)
}
export default function PaymentPage(){return<ToastProvider><PaymentContent/></ToastProvider>}
